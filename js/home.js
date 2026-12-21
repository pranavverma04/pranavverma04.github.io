// Homepage: ASCII laptop playing the RC car video, dotted globe, chat, reveals.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ================= ASCII laptop ================= */
  const out = document.querySelector('.ascii-out');
  const vid = document.querySelector('.ascii-source');
  const C = 92;           // screen columns
  const R = 38;           // screen rows
  const RAMP = ' .:-=+*#%@';

  // seeded random so the keyboard looks the same every load
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

  const pad = (n) => ' '.repeat(Math.max(0, n));
  const L = 6;            // left margin of the screen
  const frameTop = [
    pad(L + 1) + '-' + '='.repeat(C + 4) + '-',
    pad(L) + '='.repeat(C + 6) + '=',
  ];
  const side = (row) => {
    // a few marks inside the bezel corners, like a real lid
    if (row === 0) return ['==. --.', '::.=='];
    if (row === R - 1) return ['==..-:.', '.::.=='];
    return ['==:', ':=='];
  };
  const frameBottom = [
    pad(L) + '='.repeat(C + 6) + '=',
    pad(L + 1) + '-' + '='.repeat(C + 4) + '-',
  ];
  // keyboard deck: widens towards the viewer
  const deck = [];
  const KEYS = ':-=+*#.';
  const deckRows = 7;
  for (let i = 0; i < deckRows; i++) {
    const inset = 10 - i * 1.5;
    const width = C + 6 - Math.round(inset * 2) + 2;
    let s = '';
    if (i === 0) s = ' '.repeat(Math.round(width / 2) - 1) + '.' ;
    else if (i === deckRows - 1) s = '-'.repeat(width);
    else {
      let k = '';
      while (k.length < width - 4) {
        const len = 3 + Math.floor(rnd() * 4);
        const ch = KEYS[Math.floor(rnd() * KEYS.length)];
        k += (rnd() > 0.5 ? '+' : ':') + ch.repeat(len);
      }
      s = '  ' + k.slice(0, width - 4) + '  ';
    }
    deck.push(pad(L + Math.round(inset)) + s);
  }
  const padRow = pad(L + Math.round(C / 2) - 10) + '='.repeat(4) + '+'.repeat(22) + '='.repeat(4);

  function compose(screen) {
    const lines = [...frameTop];
    for (let r = 0; r < R; r++) {
      const [a, b] = side(r);
      const inner = screen[r];
      lines.push(pad(L) + a + inner.slice(a.length - 3, C - (b.length - 3)) + b);
    }
    lines.push(...frameBottom, ...deck, '', padRow);
    return lines.join('\n');
  }

  const blank = Array.from({ length: R }, () => ' '.repeat(C));
  if (out) out.textContent = compose(blank);

  if (out && vid) {
    const cv = document.createElement('canvas');
    cv.width = C; cv.height = R;
    const cx = cv.getContext('2d', { willReadFrequently: true });
    const lum = new Float32Array(C * R);
    const bg = new Float32Array(C * R);
    const tmp = new Float32Array(C * R);
    function boxBlur(src, dst, w, h, r) {
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        let a = 0, n = 0;
        for (let k = -r; k <= r; k++) { const xx = x + k; if (xx >= 0 && xx < w) { a += src[y * w + xx]; n++; } }
        tmp[y * w + x] = a / n;
      }
      const rv = Math.max(1, Math.round(r / 2));
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        let a = 0, n = 0;
        for (let k = -rv; k <= rv; k++) { const yy = y + k; if (yy >= 0 && yy < h) { a += tmp[yy * w + x]; n++; } }
        dst[y * w + x] = a / n;
      }
    }
    let visible = true, last = 0;
    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) vid.play().catch(() => {}); else vid.pause();
    }).observe(out);

    const render = (now) => {
      requestAnimationFrame(render);
      if (!visible || vid.readyState < 2 || now - last < 41) return;   // ~24 fps
      last = now;
      const vw = vid.videoWidth, vh = vid.videoHeight;
      // crop on the band where the car spins; a cell is ~0.6 wide for 1 tall
      const aspect = (C * 0.6) / R;
      const sw = vw * 0.84, sh = sw / aspect;
      const sx = (vw - sw) / 2, sy = Math.min(vh - sh, vh * 0.3);
      cx.drawImage(vid, sx, sy, sw, sh, 0, 0, C, R);
      const px = cx.getImageData(0, 0, C, R).data;
      for (let i = 0; i < C * R; i++) lum[i] = px[i * 4] * 0.299 + px[i * 4 + 1] * 0.587 + px[i * 4 + 2] * 0.114;
      // floor light changes across the frame: compare each cell with its blurred neighbourhood
      boxBlur(lum, bg, C, R, 9);
      const rows = [];
      for (let y = 0; y < R; y++) {
        let s = '';
        for (let x = 0; x < C; x++) {
          const i = y * C + x;
          const l = lum[i];
          const gx = x > 0 && x < C - 1 ? lum[i + 1] - lum[i - 1] : 0;
          const gy = y > 0 && y < R - 1 ? lum[i + C] - lum[i - C] : 0;
          let d = (bg[i] - l) / 90 + Math.hypot(gx, gy) / 120;
          d = Math.max(0, Math.min(1, d));
          s += d < 0.14 ? ' ' : RAMP[Math.min(RAMP.length - 1, 1 + Math.floor(d * (RAMP.length - 1)))];
        }
        rows.push(s);
      }
      out.textContent = compose(rows);
    };
    requestAnimationFrame(render);
    vid.play().catch(() => {});
  }

  /* ================= dotted planet with a ring ================= */
  const gl = document.getElementById('globe');
  if (gl) {
    const ctx = gl.getContext('2d');
    const N = 1100;
    const P = [];
    const g = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), t = g * i;
      P.push([Math.cos(t) * r, y, Math.sin(t) * r]);
    }
    // ring: two bands with a dark gap, like Saturn. [distance, angle, height, speed]
    const RING = [];
    for (let i = 0; i < 2600; i++) {
      const wide = i % 5 < 3;
      const d = wide ? 1.32 + Math.random() * 0.27 : 1.67 + Math.random() * 0.19;
      RING.push([d, Math.random() * Math.PI * 2, (Math.random() - 0.5) * 0.012, 0.0045 / Math.pow(d, 1.5)]);
    }
    const ROLL = -0.36, cr = Math.cos(ROLL), sr = Math.sin(ROLL);
    let dpr = 1, W = 0, H = 0;
    const size = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      W = gl.clientWidth; H = gl.clientHeight;
      gl.width = W * dpr; gl.height = H * dpr;
    };
    size(); new ResizeObserver(size).observe(gl);

    let rotY = 0, rotX = -0.32, vY = 0.0032, vX = 0;
    let drag = null;
    gl.style.pointerEvents = 'auto';
    gl.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY }; gl.setPointerCapture(e.pointerId); });
    gl.addEventListener('pointermove', (e) => {
      if (!drag) return;
      vY = (e.clientX - drag.x) * 0.0012; vX = (e.clientY - drag.y) * 0.0012;
      drag = { x: e.clientX, y: e.clientY };
    });
    const up = () => { drag = null; };
    gl.addEventListener('pointerup', up); gl.addEventListener('pointercancel', up);

    let on = true, drawn = 0;
    new IntersectionObserver(([e]) => { on = e.isIntersecting; }).observe(gl);
    const draw = () => {
      requestAnimationFrame(draw);
      if (!on && drawn > 2) return;
      drawn++;
      if (!drag) { vY += (0.0032 - vY) * 0.02; vX += (0 - vX) * 0.05; }
      rotY += reduce ? 0 : vY; rotX = Math.max(-1.2, Math.min(1.2, rotX + vX));
      const cy = Math.cos(rotY), sy = Math.sin(rotY), cxr = Math.cos(rotX), sxr = Math.sin(rotX);
      const rad = Math.min(W, H, innerWidth) * 0.262, ox = W / 2, oy = H / 2;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const dot = (x1, y, z1, ring) => {
        const y2 = y * cxr - z1 * sxr, z2 = y * sxr + z1 * cxr;
        const k = 1.9 / (1.9 - z2 * 0.18) * rad;
        // the planet hides the part of the ring that is behind it
        if (ring && z2 < 0 && x1 * x1 + y2 * y2 < 1.02) return;
        const px = ox + (x1 * cr - y2 * sr) * k, py = oy + (x1 * sr + y2 * cr) * k;
        const depth = Math.max(0, Math.min(1, ring ? (z2 / 1.86 + 1) / 2 : (z2 + 1) / 2));   // 0 back, 1 front
        ctx.fillStyle = `rgba(${ring ? '70,70,70' : '110,110,110'},${(0.18 + depth * (ring ? 0.6 : 0.75)).toFixed(3)})`;
        const s = (ring ? 0.7 : 0.6) + depth * (ring ? 0.6 : 0.95);
        ctx.fillRect(px - s / 2, py - s / 2, s, s);
      };
      for (const [x, y, z] of P) dot(x * cy - z * sy, y, x * sy + z * cy, false);
      for (const q of RING) {
        if (!reduce) q[1] += q[3] * (vY / 0.0032);        // inner dots go round faster; a drag spins them too
        dot(Math.cos(q[1]) * q[0], q[2], Math.sin(q[1]) * q[0], true);
      }
    };
    requestAnimationFrame(draw);
  }

  /* ================= capabilities ================= */
  const capList = document.querySelector('.caps');
  if (capList && window.CAPS) {
    capList.innerHTML = CAPS.map(([t, d], i) => `
      <li><div class="row"><span>${t}</span><i>0${i + 1}</i></div><div class="more"><p>${d}</p></div></li>`).join('');
    capList.querySelectorAll('li').forEach((li) => {
      const more = li.querySelector('.more');
      const open = (v) => window.gsap
        ? gsap.to(more, { height: v ? 'auto' : 0, duration: 0.4, ease: 'power3.out' })
        : (more.style.height = v ? 'auto' : '0');
      li.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') open(true); });
      li.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') open(false); });
      li.addEventListener('click', () => open(more.offsetHeight < 2));
    });
  }

  const visList = document.querySelector('.vision');
  if (visList && window.VISION) {
    visList.innerHTML = VISION.map(([t, d]) => `<li><b>${t}</b><p>${d}</p></li>`).join('');
  }

  /* ================= copy email ================= */
  document.querySelectorAll('[data-copy]').forEach((b) => {
    b.addEventListener('click', async () => {
      const ok = b.querySelector('.ok');
      try { await navigator.clipboard.writeText(b.dataset.copy); ok.textContent = 'copied'; }
      catch { location.href = 'mailto:' + b.dataset.copy; return; }
      ok.classList.add('show'); setTimeout(() => ok.classList.remove('show'), 1600);
    });
  });

  /* ================= chat: a small model answers (worker/), set answers are the backup ================= */
  const log = document.querySelector('.chat-log');
  const form = document.querySelector('.chat-form');
  const input = form && form.querySelector('input');
  const M = window.ME || {};
  const A = [
    [/\b(hi|hello|hey|namaste|yo|hii+)\b/, 'Hi! Ask me about my hardware, my web apps, or how to reach me.'],
    [/\b(speak|spoken|dogri|hindi|mother tongue)\b/, 'I speak English, Hindi and Dogri.'],
    [/\b(ngos?|volunteer\w*|social work|charity)\b/, 'Yes, I work with NGOs alongside college and my builds.'],
    [/\b(your apps?|android|kotlin|rc pilot|drone pilot|controller apps?|mobile apps?|phone apps?)\b/, 'I made two Android apps in Kotlin + Compose: <b>RC Pilot</b> drives my RC car over UDP with a 400 ms failsafe, and <b>Drone Pilot</b> flies the drone over HTTP, a command every 60 ms. <a href="project.html?p=rc-car">RC Car</a> · <a href="project.html?p=drone">Drone</a>.'],
    [/\b(ultron|dream|future|goal|years)\b/, 'Long-term: build Ultron. The friendly version. Short-term: my own flight controller PCB, then STM32 bare-metal from January 2027.'],
    [/\b(started|start|first|kid|childhood|remote|why electronics)\b/, 'As a kid I opened our TV remote to see what was inside. I never really stopped opening things.'],
    [/\b(proud|proudest|favourite|favorite|best)\b/, 'The <b>ESP32 Drone</b>, built with my friend Palash. It broke the most, so I learned the most from it. <a href="project.html?p=drone">Read about it</a>.'],
    [/\b(rc|car|rover|drive|driving)\b/, 'My <b>RC Car</b> is an ESP32 + TB6612 build I drive from my own Android app over Wi-Fi (UDP). If the signal drops for 400 ms, it stops by itself. <a href="project.html?p=rc-car">Open it</a>.'],
    [/\b(drone|quad\w*|fly|flying|pid)\b/, 'The <b>ESP32 Drone</b> is a team build with Palash Kuchroo: a brushed quad with a 250 Hz angle → rate PID loop written from scratch. The hard part was battery brownouts; I found them with a restart counter saved in flash. <a href="project.html?p=drone">Open it</a>.'],
    [/\b(oled|handheld|mp3|cricket|game)\b/, 'My <b>OLED Handheld</b> is one joystick + OLED board that runs an MP3 player and my Pocket Cricket game at ~30 fps. <a href="project.html?p=handheld">Open it</a>.'],
    [/\b(pcb|kicad|flight controller|stm32|tape|currently|now)\b/, 'Right now I’m drawing a 30.5 mm flight controller PCB in KiCad: STM32F411, ICM-42688 IMU, barometer, USB-C. STM32 bare-metal C starts in January 2027.'],
    [/\b(hardware|embedded|firmware|electronics|robots?|esp32)\b/, 'Hardware is where I’m headed: ESP32, FreeRTOS, PID, I²C, UART, PWM. Three builds so far: RC Car, ESP32 Drone, OLED Handheld. See them in <a href="showcase.html">Showcases</a>.'],
    [/\b(metro|train|station)\b/, '<b>Delhi Metro</b> is my offline Android route guide: 275 stations, fares and exit gates, no internet needed. <a href="project.html?p=delhi-metro">Open it</a>.'],
    [/\b(hackathons?|firewatch|provo|weblyy|somewhere|mark|sih|ipo|northstar|repoverse|web|apps?|software|projects?|built|build)\b/, 'On the software side: <b>Weblyy</b> (new site + chat agent from a URL, live), <b>Somewhere</b> (co-op game built in 24 h), <b>FireWatch</b>, <b>Provo</b>, <b>Delhi Metro</b>, <b>IPO Radar</b>, <b>Northstar</b>, and <b>MARK</b> for SIH 2026. All in <a href="showcase.html">Showcases</a>.'],
    [/\b(college|study|studying|mait|degree|education|student|year)\b/, 'I’m a 2nd-year B.Tech ECE student at MAIT (GGSIPU), Delhi, batch 2025–2029.'],
    [/\b(intern\w*|hire|hiring|job|jobs|available|role|work with you)\b/, `I’m looking for an embedded / firmware internship, remote is fine. Fastest way: email <a href="mailto:${M.email}">${M.email}</a>.`],
    [/\b(resume|cv)\b/, `Here’s my resume: <a href="${M.resume}" target="_blank" rel="noopener">open the PDF</a>.`],
    [/\b(contact|email|mail|reach|linkedin|github|talk|phone)\b/, `Email me at <a href="mailto:${M.email}">${M.email}</a>, or find me on <a href="${M.linkedin}" target="_blank" rel="noopener">LinkedIn</a> and <a href="${M.github}" target="_blank" rel="noopener">GitHub</a>.`],
    [/\b(skills?|stack|languages?|know|tools?)\b/, 'C / C++, ESP32, FreeRTOS, PID, I²C / UART / PWM, KiCad. Also Kotlin for Android and JavaScript / Node for the web.'],
    [/\b(ai|micrograd|makemore|neural|ml|model|workflows?)\b/, 'I use AI coding tools in my workflow to move faster, and I check every change myself on the real board. I\u2019m also learning neural nets from zero: micrograd done, now makemore.'],
    [/\b(hobby|hobbies|free time|fun|chess|rubik\w*|cube|draw\w*|ngos?|volunteer\w*|social work|reels?|aws|mindflare)\b/, 'I play chess, solve Rubik\u2019s cubes, draw, and work with NGOs. I also cut reels for the AWS Student Builder Group at MAIT and help run Mindflare events.'],
    [/\b(who|about you|yourself|name)\b/, 'I\u2019m Pranav Verma, a 2nd-year ECE student in Delhi. I write firmware for things that move, and in my free time I play chess, draw, and work with NGOs.'],
  ];
  const FALLBACK = `I only know a few things about myself here. Try “hardware”, “drone”, “apps”, “college” or “contact”. Or email me: <a href="mailto:${M.email}">${M.email}</a>.`;

  function add(cls, html) {
    const d = document.createElement('div');
    d.className = 'msg ' + cls; d.innerHTML = html;
    log.appendChild(d); log.scrollTop = log.scrollHeight;
    if (window.gsap) gsap.from(d, { y: 10, opacity: 0, duration: 0.35, ease: 'power2.out' });
    return d;
  }
  function typeOut(el, html) {
    // reveal text char by char, keep tags whole
    const parts = html.split(/(<[^>]+>)/);
    let i = 0, j = 0, shown = '';
    el.classList.add('typing');
    const step = () => {
      for (let k = 0; k < 3; k++) {
        if (i >= parts.length) { el.classList.remove('typing'); el.innerHTML = html; return; }
        const p = parts[i];
        if (p.startsWith('<')) { shown += p; i++; continue; }
        if (j < p.length) { shown += p[j++]; } else { i++; j = 0; }
      }
      el.innerHTML = shown; log.scrollTop = log.scrollHeight;
      setTimeout(step, 14);
    };
    step();
  }
  const esc = (t) => t.replace(/[<>&"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]));
  // these always get my own words, never the model's
  const FIXED = /\b(resume|cv|contact|email|mail|linkedin|intern\w*|hire|hiring)\b/;
  const GREET = /^(hi+|hello|hey+|namaste|yo)[\s!.]*$/;
  // model text is only ever shown as text; links are added here
  function dress(text) {
    const names = (window.WORK || []).map((w) => w.title).sort((a, b) => b.length - a.length);
    const used = {};
    const re = new RegExp(`(https?://[^\\s<>)]+[^\\s<>).,;:!?])|([\\w.+-]+@[\\w-]+\\.[\\w.]*\\w)|\\b(${names.join('|')})\\b`, 'g');
    return esc(text).replace(re, (m, url, mail, name) => {
      if (url) return `<a href="${url}" target="_blank" rel="noopener">${url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}</a>`;
      if (mail) return `<a href="mailto:${mail}">${mail}</a>`;
      if (used[name]) return name;
      used[name] = 1;
      return `<a href="project.html?p=${WORK.find((w) => w.title === name).id}">${name}</a>`;
    });
  }
  const past = [];
  async function askModel(q) {
    const stop = new AbortController(), t = setTimeout(() => stop.abort(), 12000);
    try {
      const res = await fetch(M.chat, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: stop.signal,
        body: JSON.stringify({ q, past }),
      });
      if (!res.ok) return null;
      const { a } = await res.json();
      past.push({ q, a }); if (past.length > 2) past.shift();
      return dress(a);
    } catch { return null; } finally { clearTimeout(t); }
  }
  let busy = false;
  async function ask(q) {
    q = q.trim(); if (!q || busy) return false;
    busy = true;
    add('me', esc(q));
    const low = q.toLowerCase();
    const hit = A.find(([re]) => re.test(low));
    const own = hit ? hit[1] : FALLBACK;
    const el = add('bot', '');
    let html = null;
    const mine = FIXED.test(low) ? A.find(([re]) => re.test(low.match(FIXED)[0])) : null;
    if (mine) html = mine[1];
    else if (M.chat && !GREET.test(low)) {
      el.classList.add('typing');
      html = await askModel(q);
    }
    setTimeout(() => typeOut(el, html || own), html && !mine ? 0 : 380);
    busy = false;
    return true;
  }
  if (form) {
    form.addEventListener('submit', (e) => { e.preventDefault(); if (!busy) { ask(input.value); input.value = ''; } });
    document.querySelectorAll('.chat-hint button').forEach((b) => b.addEventListener('click', () => ask(b.textContent)));
  }

  /* ================= reveals ================= */
  // split the headline into real lines so each line can rise in
  const h1 = document.querySelector('.hero h1');
  function splitLines() {
    if (!h1) return [];
    const text = h1.dataset.text || h1.textContent.trim().replace(/\s+/g, ' ');
    h1.dataset.text = text;
    h1.innerHTML = text.split(' ').map((w) => `<span class="w">${w}</span>`).join(' ');
    const lines = [];
    let top = null;
    h1.querySelectorAll('.w').forEach((w) => {
      if (w.offsetTop !== top) { lines.push([]); top = w.offsetTop; }
      lines[lines.length - 1].push(w.textContent);
    });
    h1.innerHTML = lines.map((l) => `<span class="ln"><span>${l.join(' ')}</span></span>`).join('');
    return [...h1.querySelectorAll('.ln > span')];
  }

  // The intro text is decoded: a field of dashes, then random letters everywhere, then the real words.
  // The real letters stay in place (transparent) the whole time, so no line ever jumps.
  function decode(box) {
    if (!box) return;
    const GLYPHS = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789[]{}()/.,;:+';
    const any = () => GLYPHS[Math.random() * GLYPHS.length | 0];
    const chars = [];
    box.querySelectorAll('p').forEach((p) => {
      const text = p.textContent;
      const plain = document.createElement('span'), show = document.createElement('span');
      plain.className = 'sr'; plain.textContent = text;
      show.setAttribute('aria-hidden', 'true');
      text.split(/(\s+)/).forEach((word) => {
        const w = document.createElement('span');
        if (word.trim()) w.className = 'dw';
        for (const ch of word) {
          const c = document.createElement('span');
          c.className = 'dc off'; c.textContent = ch; c.dataset.g = '-';
          w.append(c); chars.push(c);
        }
        show.append(w);
      });
      p.replaceChildren(plain, show);
    });
    const plan = chars.map((c, i) => ({
      c, fill: 0.15 + Math.random() * 0.65,
      done: 1.0 + (i / chars.length) * 0.35 + Math.random() * 0.75, on: false,
    }));
    const clock = { t: 0 };
    let last = -1, seen = false;
    const run = () => gsap.to(clock, {
      t: 2.15, duration: 2.15, ease: 'none',
      onUpdate() {
        if (clock.t - last < 0.05 && clock.t < 2.15) return;
        last = clock.t;
        for (const q of plan) {
          if (q.on) continue;
          if (clock.t >= q.done) { q.on = true; q.c.classList.remove('off'); }
          else if (clock.t >= q.fill) q.c.dataset.g = any();
        }
      },
      onComplete: flicker,
    });
    // afterwards a single letter slips now and then
    const letters = chars.filter((c) => c.textContent.trim());
    function flicker() {
      gsap.delayedCall(0.6 + Math.random() * 1.2, () => {
        if (seen && !document.hidden) {
          const c = letters[Math.random() * letters.length | 0];
          c.dataset.g = any(); c.classList.add('off');
          gsap.delayedCall(0.11, () => c.classList.remove('off'));
        }
        flicker();
      });
    }
    let started = false;
    new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen && !started) { started = true; gsap.delayedCall(0.35, run); }
    }, { threshold: 0.15 }).observe(box);
  }

  const go = () => {
    const lines = splitLines();
    if (!window.gsap || reduce) return;
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    tl.from('.site-header nav a, .site-header .logo, .menu-btn', { y: -14, opacity: 0, duration: 0.6, stagger: 0.05 }, 0)
      .from(lines, { yPercent: 105, duration: 0.9, stagger: 0.09 }, 0.05)
      .from('.toon', { clipPath: 'inset(100% -16% 0% -16%)', duration: 1, ease: 'power4.inOut' }, 0.1)
      .from('.toon img', { scale: 1.18, duration: 1.4 }, 0.25)
      .from('.tape', { scale: 1.35, opacity: 0, rotation: -24, duration: 0.55, ease: 'back.out(1.6)' }, 0.75);
    decode(document.querySelector('.bio'));

    if (window.ScrollTrigger) {
      gsap.utils.toArray('.about [data-rv]').forEach((el, i) => {
        gsap.from(el, {
          y: 40, opacity: 0, duration: 0.9, ease: 'power3.out', delay: (i % 3) * 0.08,
          scrollTrigger: { trigger: el, start: 'top 88%' },
        });
      });
      gsap.from('.caps li', {
        opacity: 0, x: -14, duration: 0.6, stagger: 0.07, ease: 'power2.out',
        scrollTrigger: { trigger: '.caps', start: 'top 85%' },
      });
      // tape lifts a little as you scroll away
      gsap.to('.tape-holder', { y: -60, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    }
  };
  (window.siteReady || Promise.resolve()).then(() => document.fonts.ready).then(go);

  let rw = innerWidth;
  addEventListener('resize', () => { if (Math.abs(innerWidth - rw) > 40) { rw = innerWidth; splitLines(); } });
})();
