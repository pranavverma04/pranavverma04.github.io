// Project page: chapters fade in and out as you scroll, the device on the right changes its screen.
(() => {
  const id = new URLSearchParams(location.search).get('p');
  const C = window.CASES && window.CASES[id];
  if (!C) { location.replace('showcase.html'); return; }

  document.title = `${C.title}. Pranav`;
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------- reading time ---------- */
  const words = C.chapters.reduce((n, ch) => n + (ch.h + ' ' + ch.p.join(' ')).split(/\s+/).length, 0);
  const mins = Math.max(1, Math.round(words / 200));

  /* ---------- screens ---------- */
  function screenHTML(s) {
    if (!s) return '';
    const pos = s.pos || '50% 50%';
    const zoom = s.zoom || 1;
    const style = `object-position:${pos};transform:scale(${zoom});transform-origin:${pos}`;
    if (s.type === 'video') return `<video data-src="${s.src}" poster="${s.poster || C.poster}" muted loop playsinline preload="none" style="${style}"></video>`;
    if (s.type === 'img') return `<img src="${s.src}" alt="" loading="lazy" style="${style}">`;
    if (s.type === 'land') return `<div class="scr-land"><img src="${s.src}" alt="${esc(s.alt)}"><span>${esc(s.line)}</span></div>`;
    if (s.type === 'note') return `<div class="scr-note"><b>${esc(s.big)}</b><span>${esc(s.line)}</span></div>`;
    if (s.type === 'flow') {
      return `<div class="scr-flow">${s.rows.map((row) => `<div class="flow-row">${row.map((x, i) =>
        i % 2 === 0 ? `<div class="fbox">${esc(x)}</div>` : `<div class="farrow"><i>↓</i>${x ? `<span>${esc(x)}</span>` : ''}</div>`
      ).join('')}</div>`).join('')}</div>`;
    }
    return '';
  }
  function frameHTML(inner, extra = '') {
    const host = C.link && /^https?:/.test(C.link[1]) ? new URL(C.link[1]).host : C.title.toLowerCase().replace(/\s+/g, '-') + '.app';
    const bar = C.frame === 'browser'
      ? `<div class="bbar"><i></i><i></i><i></i><span>${esc(host)}</span></div>` : '';
    const notch = C.frame === 'phone' ? '<div class="notch"></div>' : '';
    return `<div class="frame frame-${C.frame} ${extra}">${bar}${notch}<div class="glass">${inner}</div></div>`;
  }

  /* ---------- build sections ---------- */
  const list = [];   // { html, screen }
  list.push({
    cls: 'ch-intro',
    html: `
      <div class="intro">
        <p class="rt">Reading time: ${mins} min</p>
        <h1>${esc(C.title)}</h1>
        <p class="kind">${esc(C.kind)}</p>
        <p class="role">Role: ${esc(C.role)}</p>
        <ul class="tools">${C.tools.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
        ${C.link ? `<a class="ext" href="${C.link[1]}" target="_blank" rel="noopener">${esc(C.link[0])} ↗</a>` : ''}
      </div>`,
    screen: C.chapters[0].s,
  });
  C.chapters.forEach((ch) => list.push({
    cls: 'ch-text',
    html: `<div class="txt"><h2>${esc(ch.h)}</h2><div class="cols">${ch.p.map((p) => `<p>${esc(p)}</p>`).join('')}</div></div>`,
    screen: ch.s,
  }));
  const idx = (window.WORK || []).findIndex((w) => w.id === id);
  const own = (window.GROUPS || []).find((g) => WORK[idx] && g.id === WORK[idx].group);
  const back = document.querySelector('.back-btn');
  if (own && back) { back.href = 'showcase.html?g=' + own.id; back.textContent = '\u2190 ' + own.title; }
  const more = [1, 2, 3].map((k) => WORK[(idx + k) % WORK.length]).filter((w) => w.id !== id);
  list.push({
    cls: 'ch-more',
    html: `<div class="more"><h2>More</h2><div class="more-folders">${more.map((w) =>
      `<a class="folder" href="project.html?p=${w.id}">${window.folderSVG()}<b>${esc(w.title)}</b></a>`).join('')}</div></div>`,
    screen: null,
  });

  const N = list.length;
  const secBox = document.querySelector('.case-sections');
  secBox.innerHTML = list.map((s, i) => `
    <section class="ch ${s.cls}" data-i="${i}">
      ${s.html}
      ${s.screen ? `<div class="m-dev">${frameHTML(screenHTML(s.screen))}</div>` : ''}
    </section>`).join('');

  const device = document.querySelector('.device');
  device.innerHTML = frameHTML(list.map((s, i) => `<div class="layer" data-i="${i}">${screenHTML(s.screen)}</div>`).join(''), 'big');
  const layers = [...device.querySelectorAll('.layer')];
  const secs = [...secBox.querySelectorAll('.ch')];

  const dots = document.querySelector('.case-dots');
  dots.innerHTML = list.map((_, i) => `<button type="button" aria-label="Chapter ${i + 1}" data-i="${i}"></button>`).join('');
  const dotBtns = [...dots.querySelectorAll('button')];

  document.querySelector('.case-track').style.height = `${N * 100}vh`;

  /* ---------- scroll → chapter ---------- */
  const desktop = matchMedia('(min-width: 1024px)');
  const wrap = document.querySelector('.device-wrap');
  let lastActive = -1;

  function playOnly(layerEl) {
    layers.forEach((l) => {
      const v = l.querySelector('video');
      if (!v) return;
      if (l === layerEl) {
        if (!v.src) v.src = v.dataset.src;
        v.play().catch(() => {});
      } else if (!v.paused) v.pause();
    });
  }

  function update() {
    if (!desktop.matches) return;
    const vh = innerHeight;
    const s = Math.max(0, Math.min(N - 1, scrollY / vh));
    let active = 0, best = -1;
    secs.forEach((sec, i) => {
      const d = Math.abs(s - i);
      const o = Math.max(0, Math.min(1, 1.5 - d * 2));
      sec.style.opacity = o.toFixed(3);
      sec.style.visibility = o < 0.01 ? 'hidden' : 'visible';
      sec.style.transform = `translateY(${((i - s) * 40).toFixed(1)}px)`;
      sec.style.pointerEvents = o > 0.6 ? 'auto' : 'none';
      if (o > best) { best = o; active = i; }
      layers[i].style.opacity = o.toFixed(3);
    });
    // device: centre on the intro, slides right for the chapters, fades for "More"
    const W = innerWidth;
    const t = Math.min(1, s);
    const ease = t * t * (3 - 2 * t);
    const fw = device.offsetWidth || 300;
    const left = Math.max(0, (W - 1440) / 2);
    const cx0 = Math.max(W / 2, left + 150 + 400 + fw / 2);      // never over the intro text
    const cx1 = Math.min(W - 110 - fw / 2, Math.max(left + 150 + 470 + fw / 2, W * 0.775));
    const cx = cx0 + (cx1 - cx0) * ease;
    const fade = Math.max(0, Math.min(1, (N - 1 - s) * 2));
    wrap.style.transform = `translate(${cx.toFixed(1)}px, -50%) translateX(-50%) scale(${(1 - 0.06 * ease).toFixed(3)})`;
    wrap.style.opacity = fade.toFixed(3);
    if (active !== lastActive) {
      lastActive = active;
      dotBtns.forEach((b, i) => b.classList.toggle('on', i === active));
      playOnly(layers[active]);
    }
  }

  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  desktop.addEventListener('change', () => {
    if (!desktop.matches) {
      secs.forEach((sec) => { sec.style.cssText = ''; });
      mobileVideos();
    } else { lastActive = -1; update(); }
  });

  dots.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const y = +b.dataset.i * innerHeight;
    if (window.lenis) window.lenis.scrollTo(y, { duration: 1.1 }); else scrollTo({ top: y, behavior: 'smooth' });
  });
  addEventListener('keydown', (e) => {
    if (!desktop.matches || e.target.closest('input,textarea')) return;
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp' && e.key !== 'PageDown' && e.key !== 'PageUp') return;
    e.preventDefault();
    const cur = Math.round(scrollY / innerHeight);
    const nxt = Math.max(0, Math.min(N - 1, cur + (e.key === 'ArrowDown' || e.key === 'PageDown' ? 1 : -1)));
    if (window.lenis) window.lenis.scrollTo(nxt * innerHeight, { duration: 0.9 }); else scrollTo({ top: nxt * innerHeight, behavior: 'smooth' });
  });

  // phones: chapters stack, each with its own small device; videos play when on screen
  function mobileVideos() {
    const io = new IntersectionObserver((es) => es.forEach((en) => {
      const v = en.target;
      if (en.isIntersecting) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); } else v.pause();
    }), { threshold: 0.3 });
    secBox.querySelectorAll('.m-dev video').forEach((v) => io.observe(v));
  }

  update();
  if (!desktop.matches) mobileVideos();

  addEventListener('DOMContentLoaded', () => {
    (window.siteReady || Promise.resolve()).then(() => {
      if (!window.gsap || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      gsap.from('.back-btn', { x: -16, opacity: 0, duration: 0.6, ease: 'power3.out' });
      gsap.from('.ch-intro .intro > *', { y: 22, opacity: 0, duration: 0.7, stagger: 0.07, ease: 'power3.out' });
      gsap.from('.device', { y: 60, opacity: 0, duration: 1, ease: 'power3.out', delay: 0.1 });
      gsap.from('.case-dots', { opacity: 0, x: 12, duration: 0.6, ease: 'power3.out', delay: 0.3 });
    });
  });
})();
