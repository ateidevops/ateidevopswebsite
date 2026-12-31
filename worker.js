// Pages, pictures and styles are served directly by Cloudflare. Only two things come through here.
// Google's ownership file must answer at its exact .html address, which Cloudflare would redirect.
// Films:
// Safari needs a film in parts (HTTP 206), and Cloudflare's file hosting sends only whole files.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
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
