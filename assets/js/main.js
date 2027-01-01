/* =====================================================================
   Vivek Bartwal — portfolio interactions
   Vanilla JS, no dependencies. One requestAnimationFrame loop drives every
   scroll-linked scene; IntersectionObserver handles one-shot reveals.
   ===================================================================== */
(() => {
  'use strict';
  window.__vb = true;

  const root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };
  const easeOut = t => 1 - Math.pow(1 - t, 3);

  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = matchMedia('(pointer: fine)').matches;
  let FX = false; // full effects: desktop width and motion allowed
  const setFx = () => { FX = innerWidth >= 900 && !RM; root.classList.toggle('fx', FX); };
  setFx();

  /* ---------- clock (IST) ---------- */
  const fmtTime = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  const clocks = $$('[data-clock]');
  const tick = () => { const t = fmtTime.format(new Date()); clocks.forEach(c => { c.textContent = t; }); };
  tick(); setInterval(tick, 1000);

  /* ---------- toast + copy ---------- */
  const toastEl = $('.toast');
  let toastT;
  const toast = msg => {
    toastEl.textContent = msg; toastEl.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('show'), 1800);
  };
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-copy]');
    if (!b) return;
    const txt = b.dataset.copy;
    const done = () => { const old = b.textContent; b.textContent = 'Copied ✓'; toast('Copied: ' + txt); setTimeout(() => { b.textContent = old; }, 1600); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(txt).then(done, () => toast(txt));
    else toast(txt);
  });

  /* ---------- text scramble ---------- */
  const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+=/<>';
  function scramble(el, to, dur = 650) {
    if (RM) { el.textContent = to; return; }
    cancelAnimationFrame(el._scr);
    const len = to.length;
    const t0 = performance.now();
    const step = now => {
      const t = clamp((now - t0) / dur);
      let out = '';
      for (let i = 0; i < len; i++) {
        const at = 0.2 + 0.8 * (i / len);
        const ch = to[i];
        out += (t >= at || ch === ' ') ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0];
      }
      el.textContent = out;
      if (t < 1) el._scr = requestAnimationFrame(step); else el.textContent = to;
    };
    el._scr = requestAnimationFrame(step);
  }
  $$('[data-scramble]').forEach(a => {
    const txt = a.textContent;
    a.setAttribute('aria-label', txt.trim());   // the scramble only ever changes what is painted
    a.addEventListener('pointerenter', () => scramble(a, txt, 420));
  });

  /* ---------- word splitting ---------- */
  function splitWords(el, { inner = true, cls = 'w' } = {}) {
    let i = 0;
    const walk = node => {
      Array.from(node.childNodes).forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            const w = document.createElement('span');
            w.className = cls;
            if (inner) {
              const s = document.createElement('span');
              s.className = 'w__i'; s.textContent = part; s.style.setProperty('--wi', i);
              w.appendChild(s);
            } else w.textContent = part;
            i++;
            frag.appendChild(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && !n.classList.contains('sr-only') && n.tagName !== 'svg') walk(n);
      });
    };
    walk(el);
  }
  $$('[data-split]').forEach(el => splitWords(el));
  const statement = $('[data-words]');
  if (statement) splitWords(statement, { inner: false, cls: 'wd' });

  /* =====================================================================
     HERO: 3D letters
     ===================================================================== */
  const DEPTH = FX ? 18 : 10;
  $$('.L').forEach((L, n) => {
    const c = L.dataset.c;
    const face = $('.L__face', L);
    L.style.setProperty('--n', n);
    L.style.setProperty('--rot', `${(n % 2 ? 1 : -1) * (9 + n * 4)}deg`);
    const frag = document.createDocumentFragment();
    for (let i = DEPTH; i >= 1; i--) {
      const s = document.createElement('span');
      s.className = 'L__layer'; s.textContent = c;
      s.style.setProperty('--i', i); s.style.setProperty('--k', (i / DEPTH).toFixed(3));
      frag.appendChild(s);
    }
    L.insertBefore(frag, face);
    const ref = document.createElement('span'); ref.className = 'L__ref'; ref.textContent = c;
    const sh = document.createElement('span'); sh.className = 'L__shadow';
    L.append(ref, sh);
    if (!RM) L.addEventListener('pointerenter', () => {
      if (!root.classList.contains('is-ready')) return;
      L.classList.remove('wob'); void L.offsetWidth; L.classList.add('wob');
    });
  });

  /* =====================================================================
     INTRO (reel 2)
     ===================================================================== */
  const intro = $('#intro');
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const ready = () => { root.classList.add('is-ready'); };

  const chars = $('.intro__chars');
  if (chars) {
    const t = chars.textContent;
    chars.textContent = '';
    [...t].forEach((ch, i) => {
      const s = document.createElement('span');
      s.className = ch === ' ' ? 'ch ch--sp' : 'ch'; s.textContent = ch === ' ' ? '\u00a0' : ch; s.style.setProperty('--ci', i);
      chars.appendChild(s);
    });
    // keep the dot on the same line as the last letter when the name wraps (phones)
    const dot = chars.parentElement.querySelector('.dot');
    if (dot) chars.appendChild(dot);
  }

  async function runIntro() {
    if (!intro || !root.classList.contains('intro-on')) { if (intro) intro.hidden = true; ready(); return; }
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    window.scrollTo({ top: 0, behavior: 'instant' });

    let done = false;
    const scenes = {};
    $$('.intro__scene', intro).forEach(s => { scenes[s.dataset.scene] = s; });
    const stepEl = $('.intro__step', intro);
    const show = (name, tone, step) => {
      Object.values(scenes).forEach(s => s.classList.toggle('is-active', s.dataset.scene === name));
      intro.dataset.tone = tone; stepEl.textContent = step;
    };
    const onKey = e => { if (e.key === 'Enter' || e.key === 'Escape' || e.key === ' ') { e.preventDefault(); finish(); } };
    function finish() {
      if (done) return;
      done = true;
      try { sessionStorage.setItem('vb-intro', '1'); } catch (e) { /* private mode */ }
      removeEventListener('keydown', onKey);
      intro.classList.add('is-done');
      root.classList.remove('intro-on');
      ready();
      setTimeout(() => { intro.hidden = true; measure(); }, 1100);
    }
    addEventListener('keydown', onKey);
    $('.intro__skip', intro).addEventListener('click', finish);

    const cur = $('.fake-cursor', intro);
    const toggle = $('.toggle', intro);
    const knob = $('.toggle__knob', intro);
    const line = $('[data-line]', intro);
    const flood = $('.intro__flood', intro);

    cur.style.transform = `translate(${innerWidth * 0.8}px, ${innerHeight * 0.84}px)`;
    await sleep(420); if (done) return;
    const kr = knob.getBoundingClientRect();
    cur.style.transform = `translate(${kr.left + kr.width * 0.5}px, ${kr.top + kr.height * 0.45}px)`;
    await sleep(880); if (done) return;
    cur.classList.add('click'); await sleep(130); cur.classList.remove('click');
    toggle.classList.add('on');
    scramble(line, 'Real products.', 480);
    await sleep(560); if (done) return;
    const tr = $('.toggle__track', intro).getBoundingClientRect();
    flood.style.setProperty('--fx', `${tr.left + tr.width * 0.75}px`);
    flood.style.setProperty('--fy', `${tr.top + tr.height / 2}px`);
    flood.classList.add('go'); cur.classList.add('gone');
    await sleep(430); if (done) return;
    show('build', 'accent', '02');
    scramble($('.intro__heavy', intro), 'AI PRODUCTS', 620);
    await sleep(1000); if (done) return;
    show('flow', 'light', '03');
    for (const el of $$('.ipill, .icurve', scenes.flow)) { await sleep(140); if (done) return; el.classList.add('show'); }
    await sleep(560); if (done) return;
    show('name', 'dark', '04');
    await sleep(1250); if (done) return;
    finish();
  }

  /* =====================================================================
     SCROLL SCENES
     ===================================================================== */
  const scenes = [];
  const addScene = (el, opts) => { if (!el) return null; const s = { el, top: 0, h: 0, sp: null, mode: 'pass', k: 9, live: true, ...opts }; scenes.push(s); return s; };
  function measure() {
    const y = scrollY;
    scenes.forEach(s => { const r = s.el.getBoundingClientRect(); s.top = r.top + y; s.h = r.height; });
    layoutFlow(); layoutRing();
  }

  const mouse = { x: 0, y: 0 };
  const mSm = { x: 0, y: 0 };
  addEventListener('pointermove', e => { mouse.x = e.clientX / innerWidth - 0.5; mouse.y = e.clientY / innerHeight - 0.5; }, { passive: true });

  /* ----- hero stage ----- */
  const hero = $('.hero');
  const world = $('.world');
  const cards3d = $$('.card3d').map(c => ({ el: c, z0: parseFloat(c.style.getPropertyValue('--z0')) || -1600 }));
  const heroOut = ['.hero__copy', '.hero__aside', '.hero__foot'].map(s => $(s)).filter(Boolean);
  const heroFade = $('.hero__fade');
  const dustTick = makeDust($('.hero__dust'));

  addScene(hero, {
    mode: 'pin', k: 7,
    update(p, dt) {
      if (FX) {
        const wz = p * 560;
        world.style.transform = `translate3d(0, ${(-p * 7).toFixed(2)}vh, ${wz.toFixed(1)}px) rotateX(${(3 - p * 8 - mSm.y * 4).toFixed(2)}deg) rotateY(${(mSm.x * 9).toFixed(2)}deg)`;
        cards3d.forEach(c => {
          const z = c.z0 + p * 2900;
          const zw = z + wz;
          const o = smooth(-1750, -1200, zw) * (1 - smooth(260, 640, zw));
          c.el.style.setProperty('--z', `${z.toFixed(1)}px`);
          c.el.style.opacity = o.toFixed(3);
        });
        const out = 1 - smooth(0.02, 0.28, p);
        heroOut.forEach(el => { el.style.opacity = out.toFixed(3); el.style.translate = `0 ${(-p * 140).toFixed(1)}px`; });
        heroFade.style.opacity = smooth(0.84, 1, p).toFixed(3);
      } else {
        world.style.transform = `rotateX(${(-mSm.y * 3).toFixed(2)}deg) rotateY(${(mSm.x * 6).toFixed(2)}deg)`;
      }
      if (dustTick) dustTick(dt);
    }
  });

  function makeDust(cv) {
    if (!cv || RM) return null;
    const ctx = cv.getContext('2d');
    let W = 0, H = 0;
    const resize = () => {
      const dpr = Math.min(1.5, devicePixelRatio || 1);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = Math.max(1, W * dpr); cv.height = Math.max(1, H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize(); addEventListener('resize', resize);
    const parts = Array.from({ length: innerWidth < 700 ? 45 : 110 }, () => ({
      x: Math.random(), y: Math.random(), r: Math.random() * 1.5 + 0.3,
      s: Math.random() * 0.018 + 0.004, a: Math.random() * 0.55 + 0.15, t: Math.random() * 6.28
    }));
    return dt => {
      ctx.clearRect(0, 0, W, H);
      for (const p of parts) {
        p.y -= p.s * dt; p.t += dt * 0.7;
        if (p.y < -0.02) { p.y = 1.02; p.x = Math.random(); }
        const beam = Math.max(0, 1 - Math.abs(p.x - 0.5) * 2.1);
        const al = p.a * (0.25 + beam * 0.95) * (0.65 + 0.35 * Math.sin(p.t * 1.7));
        ctx.fillStyle = `rgba(255,216,186,${al.toFixed(3)})`;
        ctx.beginPath(); ctx.arc((p.x + Math.sin(p.t) * 0.004) * W, p.y * H, p.r, 0, 6.2832); ctx.fill();
      }
    };
  }

  /* ----- marquee + tapes (Web Animations, speed follows scroll velocity) ----- */
  const mqInner = $('.marquee__inner');
  const anims = [];
  if (!RM) {
    const mq = $('.marquee__track');
    if (mq) anims.push(mq.animate([{ transform: 'translate3d(0,0,0)' }, { transform: 'translate3d(-50%,0,0)' }], { duration: 24000, iterations: Infinity }));
    $$('.tape__track').forEach((t, i) => anims.push(t.animate([{ transform: 'translate3d(0,0,0)' }, { transform: 'translate3d(-50%,0,0)' }], { duration: 34000 + i * 9000, iterations: Infinity, direction: i ? 'reverse' : 'normal' })));
  }

  /* ----- ghost words drift ----- */
  $$('[data-ghost]').forEach(g => {
    const speed = parseFloat(g.dataset.ghost) || 0.3;
    addScene(g.parentElement, { mode: 'pass', k: 6, update(p) { g.style.transform = `translate3d(${((0.5 - p) * speed * innerWidth).toFixed(1)}px,0,0)`; } });
  });

  /* ----- about statement: words light up as you read ----- */
  if (statement) {
    const words = $$('.wd', statement);
    addScene(statement, {
      mode: 'pass', k: 10,
      update(p) {
        const q = clamp((p - 0.18) / 0.42) * words.length;
        words.forEach((w, i) => { w.style.opacity = (0.16 + 0.84 * clamp(q - i)).toFixed(2); });
      }
    });
  }

  /* ----- process: built → pushed → verified → live (reel 2) ----- */
  const proc = $('.process');
  const procSticky = $('.process__sticky');
  const flow = $('.flow');
  const steps = $$('.flow__step');
  const pills = steps.map(s => $('.pill', s));
  const curves = $$('.flow__curves > path');
  const fcur = $('.fake-cursor--flow');
  let centers = [], curveLens = [];

  function layoutFlow() {
    if (!flow || !FX) return;
    const fr = flow.getBoundingClientRect();
    const sr = procSticky.getBoundingClientRect();
    $('.flow__curves').setAttribute('viewBox', `0 0 ${fr.width} ${fr.height}`);
    const R = pills.map(p => {
      const r = p.getBoundingClientRect();
      return { l: r.left - fr.left, r: r.right - fr.left, t: r.top - fr.top, b: r.bottom - fr.top, cx: r.left - fr.left + r.width / 2, cy: r.top - fr.top + r.height / 2 };
    });
    curves.forEach((path, i) => {
      const a = R[i], b = R[i + 1];
      const x1 = a.r + 10, y1 = a.cy, x2 = b.l - 14, y2 = b.cy, dx = x2 - x1;
      const amp = Math.min(30, dx * 0.28);
      path.setAttribute('d', `M${x1} ${y1} C ${x1 + dx * 0.45} ${y1 + amp}, ${x2 - dx * 0.45} ${y2 - amp}, ${x2} ${y2}`);
      const L = path.getTotalLength();
      curveLens[i] = L;
      path.style.strokeDasharray = `${L}`;
    });
    centers = pills.map(p => {
      const r = p.getBoundingClientRect();
      return { x: r.left - sr.left + r.width * 0.6, y: r.top - sr.top + r.height * 0.62 };
    });
  }

  if (proc) {
    addScene(proc, {
      mode: 'enter', k: 10,
      update(p) {
        const e = easeOut(p);
        proc.style.setProperty('--cx', `${((1 - e) * 4).toFixed(2)}vw`);
        proc.style.setProperty('--cr', `${((1 - e) * 60).toFixed(1)}px`);
      }
    });
    addScene(proc, {
      mode: 'pin', k: 8,
      update(p) {
        if (!FX || !centers.length) return;
        const f = clamp((p - 0.08) / 0.78) * (pills.length - 1);
        steps.forEach((s, i) => s.classList.toggle('is-on', f >= i - 0.02));
        curves.forEach((c, i) => {
          const t = clamp(f - i);
          c.style.strokeDashoffset = (curveLens[i] * (1 - t)).toFixed(1);
          c.classList.toggle('done', t > 0.985);
        });
        const i0 = Math.min(Math.floor(f), centers.length - 2);
        const e = smooth(0.12, 0.88, f - i0);
        const a = centers[i0], b = centers[i0 + 1];
        const x = lerp(a.x, b.x, e);
        const y = lerp(a.y, b.y, e) - Math.sin(e * Math.PI) * 54;
        fcur.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      }
    });
  }

  /* ----- work: 3D ring carousel (reel 3) ----- */
  const pin = $('.work__pin');
  const ring = $('.work__ring');
  const projects = $$('.project');
  const N = projects.length;
  const STEP = 360 / N;
  const ringCards = [];
  let radius = 0, active = -1;

  projects.forEach((pr, i) => {
    const name = $('.project__name', pr);
    name.dataset.name = name.textContent;
    name.setAttribute('aria-label', name.textContent.trim());
    const card = document.createElement('div');
    card.className = 'ring-card';
    card.dataset.cursor = 'Open';
    card.style.setProperty('--i', i);
    card.style.setProperty('--mbg', pr.style.getPropertyValue('--mbg'));
    const clone = $('.project__media', pr).cloneNode(true);
    $$('[id]', clone).forEach(n => n.removeAttribute('id'));
    $$('figcaption', clone).forEach(n => n.remove());
    $$('img', clone).forEach(img => { img.alt = ''; img.loading = 'eager'; });
    card.appendChild(clone);
    const lab = document.createElement('span');
    lab.className = 'ring-card__label';
    lab.textContent = `${String(i + 1).padStart(2, '0')} — ${name.textContent}`;
    card.appendChild(lab);
    card.addEventListener('click', () => goTo(i));
    ring.appendChild(card);
    ringCards.push(card);
    pr.addEventListener('focusin', () => { if (FX && i !== active) jumpTo(i); });
  });

  function layoutRing() {
    if (!FX || !ringCards.length) return;
    const cw = ringCards[0].offsetWidth;
    radius = (cw / 2) / Math.tan(Math.PI / N) + cw * 0.1;
    ring.style.setProperty('--r', `${radius.toFixed(1)}px`);
    ring.style.setProperty('--step', `${STEP}deg`);
  }

  function setActive(i) {
    if (i === active) return;
    active = i;
    projects.forEach((p, j) => p.classList.toggle('is-active', j === i));
    ringCards.forEach((c, j) => c.classList.toggle('is-front', j === i));
    $('[data-work-current]').textContent = String(i + 1).padStart(2, '0');
    $$('.work__dots i').forEach((d, j) => d.classList.toggle('on', j === i));
    const nm = $('.project__name', projects[i]);
    if (FX) scramble(nm, nm.dataset.name, 560);
  }

  const pinScene = addScene(pin, {
    mode: 'pin', k: 8,
    update(p) {
      if (!FX) return;
      const f = p * (N - 1);
      const i0 = Math.floor(f);
      const eased = Math.min(N - 1, i0 + smooth(0.2, 0.8, f - i0)); // dwell on each project
      ring.style.transform = `translateZ(${(-radius).toFixed(1)}px) rotateX(-4deg) rotateY(${(-eased * STEP).toFixed(2)}deg)`;
      ringCards.forEach((c, j) => {
        let a = ((j - eased) * STEP) % 360;
        if (a > 180) a -= 360; if (a < -180) a += 360;
        const cs = Math.cos(a * Math.PI / 180);
        c.style.setProperty('--dim', (0.62 * (1 - clamp((cs + 0.2) / 1.2))).toFixed(3));
        c.style.pointerEvents = cs > 0.3 ? 'auto' : 'none';
      });
      setActive(Math.round(f));
    }
  });

  const pinTopFor = i => pinScene.top + (i / (N - 1)) * (pinScene.h - innerHeight) + 2;
  function goTo(i) {
    i = clamp(i, 0, N - 1);
    if (!FX) { projects[i].scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' }); return; }
    window.scrollTo({ top: pinTopFor(i), behavior: RM ? 'auto' : 'smooth' });
  }
  function jumpTo(i) { window.scrollTo({ top: pinTopFor(i), behavior: 'instant' }); }
  $$('.work__arrow').forEach(b => b.addEventListener('click', () => goTo(active + Number(b.dataset.dir))));
  addEventListener('keydown', e => {
    if (!FX || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') || root.classList.contains('intro-on')) return;
    const r = pin.getBoundingClientRect();
    if (r.top > 2 || r.bottom < innerHeight - 2) return;
    e.preventDefault();
    goTo(active + (e.key === 'ArrowRight' ? 1 : -1));
  });
  if (!FX) projects.forEach(p => p.classList.add('is-active'));
  else setActive(0);

  /* ----- finale (reel 1: giant type behind the cutout) ----- */
  const finale = $('.finale');
  const lines = $$('.finale__type .ln > span');
  const fPerson = $('.finale__person');
  addScene(finale, {
    mode: 'enter', k: 8,
    update(p) {
      const e = easeOut(p);
      finale.style.setProperty('--cx', `${((1 - e) * 4).toFixed(2)}vw`);
      finale.style.setProperty('--cr', `${((1 - e) * 60).toFixed(1)}px`);
      if (RM) return;
      // with the anime.js layer (html.afx) the letters drop in instead of the lines rising
      if (!root.classList.contains('afx')) lines.forEach((l, i) => l.style.setProperty('--rise', `${((1 - smooth(0.2 + i * 0.12, 0.7 + i * 0.12, p)) * 105).toFixed(1)}%`));
      fPerson.style.setProperty('--py', `${((1 - smooth(0.4, 1, p)) * 45).toFixed(1)}%`);
      fPerson.style.setProperty('--mx', `${(mSm.x * -26).toFixed(1)}px`);
    }
  });

  /* =====================================================================
     MAIN LOOP
     ===================================================================== */
  const topbar = $('.topbar');
  const progBar = $('.hud-bottom__bar i');
  let last = performance.now();
  let lastY = scrollY, vel = 0;

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000) || 0.016;
    last = now;
    const y = scrollY, vh = innerHeight;

    const k = 1 - Math.exp(-dt * 5);
    mSm.x = lerp(mSm.x, mouse.x, k); mSm.y = lerp(mSm.y, mouse.y, k);

    for (const s of scenes) {
      const inRange = !(y + vh < s.top - vh * 0.6 || y > s.top + s.h + vh * 0.6);
      if (!inRange && !s.live) continue;
      let p;
      if (s.mode === 'pin') p = (y - s.top) / Math.max(1, s.h - vh);
      else if (s.mode === 'enter') p = (y + vh - s.top) / vh;
      else p = (y + vh - s.top) / (s.h + vh);
      p = clamp(p);
      if (!inRange) { s.sp = p; s.update(p, dt); s.live = false; continue; } // settle once when leaving
      s.live = true;
      s.sp = (s.sp == null || RM) ? p : lerp(s.sp, p, 1 - Math.exp(-dt * s.k));
      s.update(s.sp, dt);
    }

    const dy = y - lastY; lastY = y;
    vel = lerp(vel, dy / dt, 0.12);
    if (anims.length) {
      const rate = 1 + clamp(Math.abs(vel) / 700, 0, 5);
      anims.forEach(a => { a.playbackRate = rate; });
      if (mqInner) mqInner.style.transform = `skewX(${clamp(-vel / 260, -9, 9).toFixed(2)}deg)`;
    }
    if (dy > 6 && y > 300 && !root.classList.contains('menu-open')) topbar.classList.add('is-hidden');
    else if (dy < -6 || y < 300) topbar.classList.remove('is-hidden');

    const docH = document.documentElement.scrollHeight - vh;
    if (progBar) progBar.style.setProperty('--prog', clamp(y / Math.max(1, docH)).toFixed(4));

    cursorFrame(dt);
    requestAnimationFrame(frame);
  }

  /* =====================================================================
     REVEALS, COUNTERS, THEME HUD
     ===================================================================== */
  const countFmt = (el, v) => {
    const dec = parseInt(el.dataset.decimals || '0', 10);
    return v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + (el.dataset.suffix || '');
  };
  // The final number is in the HTML and stays there until the element is actually revealed:
  // nothing is zeroed at load, so a screenshot, a crawler or a blocked script always sees the
  // real value. Reduced motion never animates.
  function countUp(el) {
    const to = parseFloat(el.dataset.count);
    const final = countFmt(el, to);
    if (RM || el._counted) { el.textContent = final; return; }
    el._counted = true;
    el.setAttribute('aria-label', final);   // screen readers hear the final value, never a frame
    const t0 = performance.now(), dur = 1000;
    const step = now => {
      const t = clamp((now - t0) / dur);
      el.textContent = t < 1 ? countFmt(el, to * (1 - Math.pow(2, -10 * t))) : final;
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    setTimeout(() => { el.textContent = final; }, dur + 250);   // lands even if rAF is throttled
  }

  // stagger siblings
  const groups = new Map();
  $$('[data-reveal]').forEach(el => {
    const parent = el.parentElement.closest('ol, ul, .quests__grid, .about__grid, .skills__rows, header, .work__intro, .process__head') || el.parentElement;
    const n = groups.get(parent) || 0;
    groups.set(parent, n + 1);
    el.style.setProperty('--rd', `${Math.min(n, 6) * 0.08}s`);
  });

  const rio = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      const el = en.target;
      el.classList.add('is-in');
      rio.unobserve(el);
      $$('[data-count]', el).concat(el.matches('[data-count]') ? [el] : []).forEach(countUp);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  $$('[data-reveal]').forEach(el => rio.observe(el));
  $$('[data-split]').forEach(el => { if (!el.closest('.hero')) rio.observe(el); });

  // mobile process: light pills as they come into view
  if (!FX) {
    const sio = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) en.target.classList.add('is-on'); }), { threshold: 0.6 });
    steps.forEach(s => sio.observe(s));
  }

  const footer = $('.footer');
  footer.dataset.theme = 'dark'; footer.dataset.label = 'Thanks for scrolling'; footer.dataset.index = '09';
  const hudIndex = $('[data-hud-index]'), hudLabel = $('[data-hud-label]');
  const tio = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      const s = en.target;
      root.dataset.theme = s.dataset.theme;
      hudIndex.textContent = s.dataset.index;
      hudLabel.textContent = s.dataset.label;
    });
  }, { rootMargin: '-50% 0px -50% 0px' });
  $$('main > section[data-theme]').concat(footer).forEach(s => tio.observe(s));
  root.dataset.theme = 'dark';

  /* =====================================================================
     POINTER: custom cursor, magnetic buttons, card tilt
     ===================================================================== */
  let cursorFrame = () => {};
  if (FINE && !RM) {
    const cur = $('.cursor');
    const dot = $('.cursor__dot'), ringEl = $('.cursor__ring'), label = $('.cursor__label');
    const cp = { x: -200, y: -200 }, rp = { x: -200, y: -200 };
    root.classList.add('has-cursor');
    addEventListener('pointermove', e => {
      cp.x = e.clientX; cp.y = e.clientY;
      dot.style.transform = `translate3d(${cp.x}px, ${cp.y}px, 0)`;
      cur.classList.remove('is-out');
    }, { passive: true });
    document.addEventListener('pointerover', e => {
      const lab = e.target.closest('[data-cursor]');
      const link = e.target.closest('a, button, .skill, .tl-row, .L');
      cur.classList.toggle('is-label', !!lab);
      cur.classList.toggle('is-link', !lab && !!link);
      label.textContent = lab ? lab.dataset.cursor : '';
    });
    document.documentElement.addEventListener('pointerleave', () => cur.classList.add('is-out'));
    cursorFrame = dt => {
      const k = 1 - Math.exp(-dt * 18);
      rp.x = lerp(rp.x, cp.x, k); rp.y = lerp(rp.y, cp.y, k);
      ringEl.style.transform = `translate3d(${rp.x.toFixed(1)}px, ${rp.y.toFixed(1)}px, 0)`;
    };

    $$('[data-magnetic]').forEach(b => {
      b.addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${((e.clientX - r.left - r.width / 2) * 0.22).toFixed(1)}px, ${((e.clientY - r.top - r.height / 2) * 0.3).toFixed(1)}px)`;
      });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });

    $$('.quest, .archive').forEach(q => {
      q.addEventListener('pointermove', e => {
        const r = q.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        q.style.transform = `perspective(900px) rotateX(${((0.5 - y) * 8).toFixed(2)}deg) rotateY(${((x - 0.5) * 10).toFixed(2)}deg) translateY(-6px)`;
        q.style.setProperty('--gx', `${(x * 100).toFixed(1)}%`);
        q.style.setProperty('--gy', `${(y * 100).toFixed(1)}%`);
      });
      q.addEventListener('pointerleave', () => { q.style.transform = ''; });
    });
  }

  /* =====================================================================
     MENU, REPLAY, RESIZE
     ===================================================================== */
  const menuBtn = $('.menu-btn'), menu = $('#menu');
  const setMenu = open => {
    menuBtn.setAttribute('aria-expanded', String(open));
    menu.hidden = !open;
    root.classList.toggle('menu-open', open);
    menuBtn.textContent = open ? 'Close' : 'Menu';
  };
  menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
  menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('menu-open')) setMenu(false); });

  $('.footer__replay').addEventListener('click', () => {
    try { sessionStorage.removeItem('vb-intro'); } catch (e) { /* ignore */ }
    window.scrollTo({ top: 0, behavior: 'instant' });
    location.reload();
  });

  let rT;
  addEventListener('resize', () => {
    clearTimeout(rT);
    rT = setTimeout(() => {
      const was = FX; setFx();
      if (was !== FX) { location.reload(); return; } // layouts differ too much to morph live
      measure();
    }, 150);
  });

  measure();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  addEventListener('load', measure);
  requestAnimationFrame(frame);
  runIntro();
})();
