// Shared: splash, cursor, trail, magnetic links, dot grids, smooth scroll, mobile menu.
(() => {
  const fine = matchMedia('(pointer: fine)').matches;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- splash ---------- */
  const splash = document.querySelector('.splash');
  const bar = splash && splash.querySelector('.bar');
  const frames = ['|', '/', '—', '\\'];
  let fi = 0;
  const spin = bar ? setInterval(() => { bar.textContent = frames[fi++ % 4]; }, 90) : 0;
  const t0 = performance.now();
  window.siteReady = new Promise((res) => {
    const done = () => {
      const wait = Math.max(0, 700 - (performance.now() - t0));
      setTimeout(() => {
        clearInterval(spin);
        if (!splash) return res();
        if (window.gsap && !reduce) {
          gsap.to(splash, { opacity: 0, duration: 0.45, ease: 'power2.out', onComplete: () => { splash.remove(); } });
          setTimeout(res, 120);
        } else { splash.remove(); res(); }
      }, wait);
    };
    if (document.readyState === 'complete') done(); else addEventListener('load', done, { once: true });
  });

  /* ---------- smooth scroll ---------- */
  let lenis = null;
  if (window.Lenis && !reduce) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    window.lenis = lenis;
    if (window.gsap && window.ScrollTrigger) {
      gsap.registerPlugin(ScrollTrigger);
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  }
  // in-page anchors
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href*="#"]');
    if (!a) return;
    const url = new URL(a.href, location.href);
    if (url.pathname !== location.pathname) return;
    const el = url.hash && document.querySelector(url.hash);
    if (!el) return;
    e.preventDefault();
    closeMenu();
    if (lenis) lenis.scrollTo(el, { offset: -40, duration: 1.2 });
    else el.scrollIntoView({ behavior: 'smooth' });
  });

  /* ---------- mobile menu ---------- */
  const menu = document.querySelector('.mobile-menu');
  function closeMenu() { if (menu) menu.classList.remove('open'); }
  document.querySelector('[data-menu-open]')?.addEventListener('click', () => menu.classList.add('open'));
  document.querySelectorAll('[data-menu-close]').forEach((b) => b.addEventListener('click', closeMenu));

  /* ---------- cursor dot + trail ---------- */
  const mouse = { x: innerWidth / 2, y: innerHeight / 2, in: false };
  window.mouse = mouse;
  addEventListener('pointermove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.in = true; }, { passive: true });
  document.addEventListener('pointerleave', () => { mouse.in = false; });

  const dot = document.getElementById('cursor-dot');
  const trail = document.getElementById('cursor-trail');
  if (fine && dot && trail) {
    const ctx = trail.getContext('2d');
    let dpr = 1;
    const size = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      trail.width = innerWidth * dpr; trail.height = innerHeight * dpr;
      trail.style.width = innerWidth + 'px'; trail.style.height = innerHeight + 'px';
    };
    size(); addEventListener('resize', size);

    const pos = { x: mouse.x, y: mouse.y };
    let scale = 1, scaleTo = 1;
    const pts = [];
    document.addEventListener('pointerover', (e) => {
      scaleTo = e.target.closest('a,button,input,.folder,[data-magnetic]') ? 2.4 : 1;
    });
    const loop = (now) => {
      pos.x += (mouse.x - pos.x) * 0.35;
      pos.y += (mouse.y - pos.y) * 0.35;
      scale += (scaleTo - scale) * 0.2;
      dot.style.transform = `translate(${pos.x}px, ${pos.y}px) translate(-50%, -50%) scale(${scale.toFixed(3)})`;

      pts.push({ x: pos.x, y: pos.y, t: now });
      while (pts.length && now - pts[0].t > 420) pts.shift();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i];
        const life = 1 - (now - b.t) / 420;
        ctx.strokeStyle = `rgba(52,59,252,${(life * 0.55).toFixed(3)})`;
        ctx.lineWidth = 1 + life * 5;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  /* ---------- magnetic links ---------- */
  if (fine && window.gsap) {
    document.querySelectorAll('[data-magnetic]').forEach((el) => {
      const tgt = el.querySelector('[data-magnetic-target]') || el;
      const xTo = gsap.quickTo(tgt, 'x', { duration: 0.5, ease: 'elastic.out(1, 0.4)' });
      const yTo = gsap.quickTo(tgt, 'y', { duration: 0.5, ease: 'elastic.out(1, 0.4)' });
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        xTo((e.clientX - (r.left + r.width / 2)) * 0.35);
        yTo((e.clientY - (r.top + r.height / 2)) * 0.45);
      });
      el.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
    });
  }

  /* ---------- dot grids ---------- */
  // Dots every 120px, aligned to the page (first column at x = 60).
  window.dotGrid = function dotGrid(canvas) {
    const ctx = canvas.getContext('2d');
    const host = canvas.parentElement;
    let w = 0, h = 0, dpr = 1, dots = [];
    const STEP = 120, R = 1.3, PUSH = 26, RANGE = 150;
    const build = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      w = host.clientWidth; h = host.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      const off = canvas.getBoundingClientRect().left + scrollX;
      dots = [];
      const step = innerWidth < 700 ? 80 : STEP;
      const startX = ((60 - off) % step + step) % step;
      const startY = innerWidth < 700 ? 40 : 90;
      for (let y = startY; y < h - 8; y += step)
        for (let x = startX; x < w; x += step) dots.push({ x, y, ox: 0, oy: 0 });
    };
    build();
    new ResizeObserver(build).observe(host);
    const draw = () => {
      const r = canvas.getBoundingClientRect();
      const visible = r.bottom > 0 && r.top < innerHeight;
      if (visible) {
        const mx = mouse.x - r.left, my = mouse.y - r.top;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);
        for (const d of dots) {
          let tx = 0, ty = 0, near = 0;
          if (mouse.in && fine) {
            const dx = d.x - mx, dy = d.y - my, dist = Math.hypot(dx, dy);
            if (dist < RANGE && dist > 0.1) {
              near = 1 - dist / RANGE;
              tx = (dx / dist) * PUSH * near; ty = (dy / dist) * PUSH * near;
            }
          }
          d.ox += (tx - d.ox) * 0.12; d.oy += (ty - d.oy) * 0.12;
          ctx.fillStyle = near > 0.05 ? `rgba(52,59,252,${0.25 + near * 0.6})` : '#cfcfcf';
          ctx.beginPath(); ctx.arc(d.x + d.ox, d.y + d.oy, R + near * 1.2, 0, Math.PI * 2); ctx.fill();
        }
      }
      requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
  };
  document.querySelectorAll('canvas.dots').forEach((c) => window.dotGrid(c));

  /* ---------- header hides on scroll down ---------- */
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  const header = document.querySelector('.site-header');
  if (header) {
    let lastY = scrollY, hidden = false;
    const onScroll = () => {
      const y = scrollY;
      const hide = y > 140 && y > lastY + 2;
      const show = y < lastY - 2 || y <= 140;
      if (hide && !hidden) { hidden = true; header.classList.add('away'); }
      else if (show && hidden) { hidden = false; header.classList.remove('away'); }
      lastY = y;
    };
    addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------- footer year ---------- */
  document.querySelectorAll('[data-year]').forEach((e) => { e.textContent = new Date().getFullYear(); });
})();
