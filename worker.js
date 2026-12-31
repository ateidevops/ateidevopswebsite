// Pages, pictures and styles are served directly by Cloudflare. Three things come through here:
// 1. The enquiry form, sent by email to info@ateidevops.co.ke through Cloudflare Email Sending.
// 2. Google's ownership file, which must answer at its exact .html address.
// 3. Films. Safari needs a film in parts (HTTP 206), and Cloudflare's file hosting sends only whole files.
const FIELDS = { name: 120, email: 200, phone: 60, service: 120, message: 5000 };

async function brief(request, env) {
  const reply = (status, success) => Response.json({ success }, { status });
  if (request.method !== 'POST') return reply(405, false);
  if (request.headers.get('Origin') !== new URL(request.url).origin) return reply(403, false);
  if (+request.headers.get('Content-Length') > 50000) return reply(413, false);
  const { success: allowed } = await env.LIMIT.limit({ key: request.headers.get('CF-Connecting-IP') || 'local' });
  if (!allowed) return reply(429, false);

  let form;
  try { form = await request.formData(); } catch { return reply(400, false); }
  if (form.get('_honey')) return reply(200, true); // a bot filled in the hidden field
  const d = {};
  for (const [k, max] of Object.entries(FIELDS)) {
    const v = String(form.get(k) ?? '').trim().slice(0, max);
    d[k] = k === 'message' ? v : v.replace(/[\x00-\x1f\x7f]+/g, ' ');
  }
  if (!d.name || !d.message || !/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(d.email)) return reply(400, false);

  try {
    await env.EMAIL.send({
      from: { email: 'website@forms.ateidevops.co.ke', name: 'Atei Devops website' },
      to: 'info@ateidevops.co.ke',
      replyTo: d.email,
      subject: `New project enquiry from ${d.name}`,
      text: `Name: ${d.name}\nEmail: ${d.email}\nPhone: ${d.phone || 'not given'}\nService: ${d.service || 'not chosen'}\n\n${d.message}\n\nReply to this email to answer ${d.name} directly.`,
    });
    return reply(200, true);
  } catch (e) {
    console.error('Enquiry email failed:', e.code, e.message);
    return reply(502, false);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/brief') return brief(request, env);
    if (url.pathname.startsWith('/google')) {
      url.pathname = url.pathname.replace(/\.html$/, '');
      return env.ASSETS.fetch(new Request(url, request));
    }
    const range = request.headers.get('Range');
    const headers = new Headers(request.headers);
    headers.delete('Range');
    const whole = await env.ASSETS.fetch(new Request(request, { headers }));
    if (whole.status !== 200) return whole;

    const out = new Headers(whole.headers);
    out.set('Accept-Ranges', 'bytes');
    const m = request.method === 'GET' && range?.match(/^bytes=(\d*)-(\d*)$/);
    if (!m || (!m[1] && !m[2])) return new Response(whole.body, { status: 200, headers: out });

    const file = await whole.arrayBuffer(), size = file.byteLength;
    const start = m[1] ? +m[1] : Math.max(0, size - +m[2]);
    const end = m[1] && m[2] ? Math.min(+m[2], size - 1) : size - 1;
    out.delete('Content-Length');
    if (start >= size || start > end) {
      out.set('Content-Range', `bytes */${size}`);
      return new Response(null, { status: 416, headers: out });
    }
    out.set('Content-Range', `bytes ${start}-${end}/${size}`);
    return new Response(file.slice(start, end + 1), { status: 206, headers: out });
  },
};
