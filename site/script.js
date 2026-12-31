const $ = s => document.querySelector(s);

/* Runs once per page. Every piece checks that it is on this page first. */
function init() {
  /* Menu */
  const menu = $('#menu'), nav = $('#nav');
  const setMenu = open => {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', open);
    menu.textContent = open ? 'Close' : 'Menu';
  };
  menu.onclick = () => setMenu(!nav.classList.contains('open'));
  document.onkeydown = e => { if (e.key === 'Escape') setMenu(false); };

  /* Television */
  if ($('#channels')) {
    const channels = JSON.parse($('#channels').textContent), screen = $('#screen');
    let ch = 0;
    $('#channel').onclick = () => {
      const [name, href, cover] = channels[ch = (ch + 1) % channels.length];
      const pic = screen.firstElementChild;
      pic.removeAttribute('width'); pic.removeAttribute('height');
      pic.src = cover;
      screen.href = $('#now').href = href;
      screen.setAttribute('aria-label', 'Open ' + name);
      $('#now').textContent = name;
      screen.classList.remove('flick'); void screen.offsetWidth; screen.classList.add('flick');
    };
  }

  /* Project filters */
  if ($('#filters')) {
    $('#filters').hidden = false;
    $('#filters').onclick = e => {
      const b = e.target.closest('button');
      if (!b) return;
      $('#wall').classList.toggle('few', b.dataset.type !== 'All projects');
      for (const a of $('#wall').children) a.hidden = !a.dataset.types.split('|').includes(b.dataset.type);
      for (const x of $('#filters').children) x.setAttribute('aria-pressed', x === b);
    };
  }

  /* Service dials: a dot lights up with its service */
  document.querySelectorAll('.dial-row').forEach(row => {
    const dots = row.querySelectorAll('circle');
    row.querySelectorAll('[data-service]').forEach((link, i) => {
      const lit = on => () => dots[i].classList.toggle('on', on);
      link.onmouseenter = link.onfocus = lit(true);
      link.onmouseleave = link.onblur = lit(false);
    });
  });

  /* Project pages: jump row, tall film on phones, one film at a time */
  if ($('.pick')) {
    const row = $('.pick');
    row.scrollLeft = row.querySelector('[aria-current]').offsetLeft - row.firstElementChild.offsetWidth - 40;
    const film = $('[data-tall]');
    if (film && matchMedia('(max-width: 640px)').matches) { film.className = 'tall'; film.poster = film.dataset.tallPoster; film.src = film.dataset.tall; }
    $('main').addEventListener('play', e => document.querySelectorAll('video').forEach(v => v !== e.target && v.pause()), true);
  }

  /* Enquiry form. contact.html?service=… fills in the service. */
  if ($('#brief')) {
    const want = new URLSearchParams(window.previewSearch || location.search).get('service');
    if (want) $('#f-service').value = want;
    $('#brief').onsubmit = async e => {
      e.preventDefault();
      const form = e.target, send = $('#send'), status = $('#status');
      send.disabled = true; send.textContent = 'Sending your brief…'; status.textContent = '';
      try {
        const r = await fetch('https://formsubmit.co/ajax/info@ateidevops.co.ke', { method: 'POST', headers: { Accept: 'application/json' }, body: new FormData(form), signal: AbortSignal.timeout(20000) });
        if (!r.ok || String((await r.json()).success) !== 'true') throw 0;
        form.reset();
        status.textContent = 'Sent. We’ll be in touch within 24 hours.';
      } catch {
        /* The form service is down: hand over the same brief, already written, by WhatsApp or email. */
        const d = new FormData(form), text = encodeURIComponent(['name', 'email', 'phone', 'service', 'message'].filter(k => d.get(k)).map(k => k[0].toUpperCase() + k.slice(1) + ': ' + d.get(k)).join('\n'));
        status.innerHTML = `Our form is having trouble. Your brief is ready to go another way: <a href="https://wa.me/254795203468?text=${text}" target="_blank" rel="noreferrer">send it on WhatsApp</a> or <a href="mailto:info@ateidevops.co.ke?subject=New%20project%20enquiry&body=${text}">send it by email</a>.`;
      }
      send.disabled = false; send.textContent = 'Send your brief';
    };
  }
}
init();
