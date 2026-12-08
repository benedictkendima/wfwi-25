/* WfWI Nigeria · 25 Years · interactions (no dependencies) */
(() => {
  const doc = document.documentElement;
  const body = document.body;
  doc.classList.add('js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

    // auto mode: switch phase by today's date in Jos, so no redeploy is needed on the day
  if (body.dataset.phaseEvent) {
    const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Lagos' }).format(new Date()); // YYYY-MM-DD
    body.dataset.phase = today >= body.dataset.phaseAfter ? 'after'
      : today >= body.dataset.phaseEvent ? 'event' : 'before';
  }
  const qp = new URLSearchParams(location.search).get('phase');
  if (['before', 'event', 'after'].includes(qp)) body.dataset.phase = qp;

  /* ---------- Split headlines into words (keeps <em>) ---------- */
  let wi = 0;
  const splitNode = node => {
    [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.append(' '); return; }
          const w = document.createElement('span');
          w.className = 'w';
          const inner = document.createElement('span');
          inner.style.setProperty('--i', wi++);
          inner.textContent = part;
          w.append(inner);
          frag.append(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) splitNode(n);
    });
  };
  $$('.split').forEach(el => { wi = 0; splitNode(el); });

  /* ---------- Reveal on scroll + counters ---------- */
  const countUp = el => {
    const end = +el.dataset.count, suffix = el.dataset.suffix || '';
    if (reduce) return;
    const dur = 2000, t0 = performance.now();
    const tick = t => {
      const p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 4);
      el.textContent = Math.round(end * e).toLocaleString('en-US') + suffix;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    $$('[data-count]', e.target).forEach(countUp);
    io.unobserve(e.target);
  }), { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
  $$('.rail').forEach(r => $$('.mile', r).forEach((m, i) => m.style.setProperty('--i', i)));
  $$('.reveal, .reveal-img, .split, .rail').forEach(el => io.observe(el));
  // the hero headline animates straight away
  requestAnimationFrame(() => $('.hero .split')?.classList.add('in'));

  /* ---------- The golden thread ---------- */
  const main = $('main');
  const svg = $('.thread');
  const path = $('.thread path');
  const knot = $('.thread circle');
  let threadLen = 0, threadTop = 0, threadBottom = 1;

  const drawThread = () => {
    const W = main.clientWidth;
    const edge = W > 760 ? 22 : 12;
    const L = edge, R = W - edge;
    const secs = $$('main > section').filter(s => s.offsetParent !== null)
      .sort((a, b) => a.offsetTop - b.offsetTop);
    if (!secs.length) return;
    const target = $('.knot-target');
    const endY = target ? target.getBoundingClientRect().top - main.getBoundingClientRect().top + 110 : main.scrollHeight - 40;
    let side = R, y = secs[0].offsetTop + secs[0].offsetHeight * 0.35;
    let d = `M ${side} ${y}`;
    secs.slice(1).forEach(s => {
      const b = s.offsetTop;
      if (b >= endY) return;
      const next = side === R ? L : R;
      d += ` L ${side} ${b - 70} C ${side} ${b - 10}, ${next} ${b + 10}, ${next} ${b + 70}`;
      side = next;
    });
    // end: swing in and tie a small loop (the knot)
    const kx = W / 2, ky = endY;
    d += ` L ${side} ${ky - 120} C ${side} ${ky - 40}, ${kx} ${ky - 60}, ${kx} ${ky}`;
    d += ` c 14 -18, 30 -2, 14 12 c -12 10, -28 -2, -14 -12`;
    svg.setAttribute('viewBox', `0 0 ${W} ${main.scrollHeight}`);
    path.setAttribute('d', d);
    knot.setAttribute('cx', kx); knot.setAttribute('cy', ky);
    threadLen = path.getTotalLength();
    threadTop = y; threadBottom = ky;
    path.style.strokeDasharray = threadLen;
    onScroll();
  };

  /* ---------- Scroll: thread progress, menu ring, top bar ---------- */
  const ring = $('.ring__bar');
  const topbar = $('.topbar');
  const hero = $('.hero');
  let ticking = false;
  function onScroll() {
    const max = doc.scrollHeight - innerHeight;
    const p = max > 0 ? Math.min(scrollY / max, 1) : 0;
    if (ring) ring.style.strokeDashoffset = 113.1 * (1 - p);
    topbar.classList.toggle('solid', scrollY > hero.offsetHeight - 80);
    if (threadLen) {
      const mainTop = main.offsetTop;
      const yNow = scrollY + innerHeight * 0.75 - mainTop;
      const f = reduce ? 1 : Math.max(0, Math.min((yNow - threadTop) / (threadBottom - threadTop), 1));
      path.style.strokeDashoffset = threadLen * (1 - f);
      svg.classList.toggle('done', f >= 1);
    }
    ticking = false;
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  let rT;
  addEventListener('resize', () => { clearTimeout(rT); rT = setTimeout(drawThread, 200); });
  addEventListener('load', drawThread);
  if (document.fonts) document.fonts.ready.then(drawThread);
  if ('ResizeObserver' in window) new ResizeObserver(() => { clearTimeout(rT); rT = setTimeout(drawThread, 200); }).observe(main);
  drawThread();

  /* ---------- Menu ---------- */
  const pill = $('.pill'), menu = $('#menu');
  $$('#menu li').forEach((li, i) => li.style.setProperty('--i', i));
  const setMenu = open => {
    pill.setAttribute('aria-expanded', open);
    pill.querySelector('span').textContent = open ? 'Close' : 'Menu';
    if (open) { menu.hidden = false; requestAnimationFrame(() => menu.classList.add('open')); }
    else { menu.classList.remove('open'); setTimeout(() => { if (!menu.classList.contains('open')) menu.hidden = true; }, 700); }
  };
  pill.addEventListener('click', () => setMenu(pill.getAttribute('aria-expanded') !== 'true'));
  menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  /* ---------- Bottom sheet: stories and leaders ---------- */
  const sheet = $('#sheet');
  $$('[data-story]').forEach(btn => btn.addEventListener('click', () => {
    const tpl = $('#story-' + btn.dataset.story);
    $('.sheet__body', sheet).replaceChildren(tpl.content.cloneNode(true));
    sheet.showModal();
  }));
  $$('[data-sheet]').forEach(btn => btn.addEventListener('click', () => {
    const tpl = $('#' + btn.dataset.sheet);
    $('.sheet__body', sheet).replaceChildren(tpl.content.cloneNode(true));
    sheet.showModal();
    sheet.scrollTop = 0;
  }));
  $('.sheet__close')?.addEventListener('click', () => sheet.close());
  sheet?.addEventListener('click', e => { if (e.target === sheet) sheet.close(); });

  /* ---------- Videos: load YouTube only on tap ---------- */
  $$('[data-yt]').forEach(btn => btn.addEventListener('click', () => {
    const f = document.createElement('iframe');
    f.src = `https://www.youtube-nocookie.com/embed/${btn.dataset.yt}?autoplay=1&rel=0`;
    f.allow = 'autoplay; encrypted-media; picture-in-picture';
    f.allowFullscreen = true;
    f.title = btn.getAttribute('aria-label') || 'Video';
    btn.replaceWith(f);
    if (window.goatcounter) goatcounter.count({ path: 'video-' + btn.dataset.yt, event: true });
  }));

  /* ---------- Event day: highlight the live programme item ---------- */
  const markLive = () => {
    if (body.dataset.phase !== 'event') return;
    const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Lagos', hour: '2-digit', minute: '2-digit', hour12: false })
      .formatToParts(new Date());
    const now = parts.find(p => p.type === 'hour').value + ':' + parts.find(p => p.type === 'minute').value;
    $$('.prog__item[data-start]').forEach(li => {
      const s = li.dataset.start, e = li.dataset.end || '23:59';
      if (!s) return;
      li.classList.toggle('live', now >= s && now < e);
      li.classList.toggle('past', now >= e);
    });
  };
  markLive();
  setInterval(markLive, 60000);

  /* ---------- Share links ---------- */
  const url = encodeURIComponent(location.origin + location.pathname);
  const text = encodeURIComponent('Celebrating 25 years of Women for Women International in Nigeria');
  const share = {
    whatsapp: `https://wa.me/?text=${text}%20${url}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${url}`,
    x: `https://twitter.com/intent/tweet?text=${text}&url=${url}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${url}`,
  };
  $$('[data-share]').forEach(a => {
    a.href = share[a.dataset.share];
    a.target = '_blank';
    a.rel = 'noopener';
  });

  /* ---------- Partner enquiry form (Netlify Forms) ---------- */
  const form = $('.form');
  form?.addEventListener('submit', async e => {
    e.preventDefault();
    const status = $('.form__status', form);
    const btn = $('button[type=submit]', form);
    btn.disabled = true;
    status.textContent = 'Sending…';
    try {
      const res = await fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(new FormData(form)).toString(),
      });
      if (!res.ok) throw new Error(res.status);
      form.reset();
      status.textContent = 'Thank you. Your message has been sent, and we will be in touch soon.';
      if (window.goatcounter) goatcounter.count({ path: 'partner-enquiry', event: true });
    } catch {
      status.textContent = 'Sorry, that did not send. Please try again or email us directly.';
    } finally {
      btn.disabled = false;
    }
  });

  /* ---------- Analytics: count which QR placement brought the visitor ---------- */
  const src = new URLSearchParams(location.search).get('src');
  if (src) addEventListener('load', () => window.goatcounter?.count({ path: 'qr-' + src, event: true }));
  $$('a[href="#partner"]').forEach(a => a.addEventListener('click', () => window.goatcounter?.count({ path: 'tap-partner', event: true })));
})();