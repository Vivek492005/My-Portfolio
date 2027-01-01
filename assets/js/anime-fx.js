/* =====================================================================
   Vivek Bartwal — anime.js layer
   Four section animations on top of main.js, with anime.js 5.1.0
   (vendor/anime.min.js, MIT, trimmed to what this file imports).

   - Journey: a line draws down the timeline with the scroll, and each
     row's dot pops when the line reaches it.
   - Side quests: the cards are dealt from one stack into their places.
   - Toolbox: each row's chips ripple in; hovering a chip ripples the row.
   - Contact: the letters of "Let's build." drop into their lines with weight,
     then the contact buttons pop in.

   Nothing is hidden before this file runs, so if it fails to load the page
   is exactly what it was before. With reduced motion nothing here runs.
   ===================================================================== */
import {
  animate, createTimeline, createDrawable, onScroll, splitText, spring, stagger, set,
} from './vendor/anime.min.js';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));

const WIDE = innerWidth >= 900;                              // main.js's breakpoint for full effects
const FINE = matchMedia('(pointer: fine)').matches;
// No manual refresh: anime.js's scroll container re-measures its observers whenever the page resizes.

// Only hide what the visitor hasn't reached yet: anything already on screen stays as it is.
const ahead = el => el.getBoundingClientRect().top > innerHeight * 0.9;
// While anime.js drives transform and opacity, the site's CSS transitions on them would smear every frame.
const busy = (els, on) => els.forEach(el => el.classList.toggle('afx-busy', on));
// Hand the elements back to the CSS: the last frame equals the CSS state, so nothing moves. (anime.js's
// cleanInlineStyles would restore the inline values from before the animation, i.e. the opacity:0 pre-hide.)
const release = (els, props = ['transform', 'opacity']) => els.forEach(el => {
  props.forEach(p => el.style.removeProperty(p));
  el.classList.remove('afx-busy');
});
// onScroll's repeat:false still lets onEnter fire again until the target is scrolled fully past.
const once = fn => { let done = false; return () => { if (!done) { done = true; fn(); } }; };

if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.documentElement.classList.add('afx');           // main.js leaves the finale's line rise to this file
  journey();
  quests();
  skills();
  finale();
}

/* ---------- Journey: scroll-drawn line ---------- */
function journey() {
  const tl = $('.timeline');
  if (!tl) return;
  const rows = $$('.tl-row', tl);
  const NS = 'http://www.w3.org/2000/svg';
  const node = (tag, cls) => { const n = document.createElementNS(NS, tag); n.setAttribute('class', cls); return n; };
  const svg = node('svg', 'tl-line');
  svg.setAttribute('aria-hidden', 'true');
  const track = node('path', 'tl-line__track');
  const ink = node('path', 'tl-line__ink');
  const dots = rows.map(() => node('circle', 'tl-line__dot'));
  svg.append(track, ink, ...dots);
  tl.prepend(svg);

  // Dots sit on each row's date. Positions are fractions of the line, so the draw progress lights them.
  let marks = [];
  const layout = () => {
    const h = tl.offsetHeight;
    svg.setAttribute('viewBox', `0 0 20 ${h}`);
    svg.style.height = `${h}px`;
    track.setAttribute('d', `M10 0V${h}`);
    ink.setAttribute('d', `M10 0V${h}`);
    marks = rows.map((row, i) => {
      const when = $('.tl-row__when', row) || row;
      const y = row.offsetTop + when.offsetTop + when.offsetHeight / 2;
      dots[i].setAttribute('cx', '10');
      dots[i].setAttribute('cy', y.toFixed(1));
      return y / h;
    });
  };
  layout();
  dots.forEach(d => d.setAttribute('r', '0'));

  const light = p => rows.forEach((row, i) => {
    const on = p >= marks[i];
    if (on === Boolean(row.afxLit)) return;
    row.afxLit = on;
    row.classList.toggle('is-lit', on);
    animate(dots[i], on
      ? { r: WIDE ? 5 : 4, ease: spring({ bounce: 0.55, duration: 420 }) }
      : { r: 0, duration: 180, ease: 'in(2)' });
  });

  // The tip runs from 80% of the viewport (timeline top) to 50% (timeline bottom): always on screen.
  const scroll = onScroll({ target: tl, enter: '80% top', leave: '50% bottom', sync: 0.25 });
  const [drawable] = createDrawable(ink);
  const draw = animate(drawable, {
    draw: ['0 0', '0 1'],
    ease: 'linear',
    duration: 1000,
    autoplay: scroll,
    onUpdate: self => light(self.progress),
  });
  new ResizeObserver(() => { layout(); light(draw.progress); }).observe(tl);
}

/* ---------- Side quests: deal the cards ---------- */
function quests() {
  const grid = $('.quests__grid');
  if (!grid) return;
  const cards = $$('.quest, .archive', grid);
  cards.forEach(c => c.removeAttribute('data-reveal'));    // main.js's fade-up steps aside for these
  if (!ahead(grid)) return;
  set(cards, { opacity: 0 });
  if (WIDE) {
    onScroll({ target: grid, enter: '80% top', repeat: false, onEnter: once(() => deal(grid, cards)) });
  } else {
    // One column on phones: each card arrives on its own as it scrolls in.
    cards.forEach((card, i) =>
      onScroll({ target: card, enter: '92% top', repeat: false, onEnter: once(() => slide(card, i)) }));
  }
}

function deal(grid, cards) {
  const g = grid.getBoundingClientRect();
  const cx = g.left + g.width / 2;
  // the stack forms in the middle of the grid's visible part, and never lower than 70% down the screen
  const cy = Math.min(g.top + (Math.min(g.bottom, innerHeight) - g.top) * 0.5, innerHeight * 0.7);
  const centre = c => { const r = c.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  const tilt = c => parseFloat(c.style.getPropertyValue('--r')) || 0;   // each card's resting angle, from the HTML
  busy(cards, true);
  const tl = createTimeline({ onComplete: () => release(cards) });
  // 1. one loose stack in the middle of the grid
  tl.set(cards, {
    x: c => cx - centre(c)[0],
    y: c => cy - centre(c)[1],
    rotate: (c, i) => (i % 2 ? 1 : -1) * (4 + i * 2.5),
    scale: 0.84,
  }, 0);
  tl.add(cards, { opacity: 1, duration: 200, ease: 'out(2)' }, stagger(35));
  // 2. dealt out from the top of the stack, each settling on a spring at its own tilt
  tl.add(cards, {
    x: 0,
    y: 0,
    scale: 1,
    rotate: c => tilt(c),
    ease: spring({ bounce: 0.32, duration: 700 }),
  }, stagger(95, { start: 340, from: 'last' }));
}

function slide(card, i) {
  busy([card], true);
  animate(card, {
    opacity: { to: 1, duration: 300, ease: 'out(2)' },
    y: { from: 64, to: 0 },
    rotate: { from: i % 2 ? 4 : -4, to: 0 },
    ease: spring({ bounce: 0.28, duration: 650 }),
    onComplete: () => release([card]),
  });
}

/* ---------- Toolbox: chip wave ---------- */
function skills() {
  $$('.skill-row').forEach(row => {
    const label = $('dt', row);
    const chips = $$('.skill', row);
    row.removeAttribute('data-reveal');
    if (FINE && WIDE) chips.forEach((chip, i) => chip.addEventListener('pointerenter', () => ripple(chips, i)));
    if (!ahead(row)) return;
    set(label, { opacity: 0 });
    set(chips, { opacity: 0 });
    onScroll({
      target: row, enter: '94% top', repeat: false, onEnter: once(() => {
        animate(label, { opacity: 1, x: { from: -16, to: 0 }, duration: 600, ease: 'out(3)', onComplete: () => release([label]) });
        animate(chips, {
          opacity: { to: 1, duration: 260, ease: 'out(2)' },
          y: { from: WIDE ? 34 : 22, to: 0 },
          rotate: { from: (c, i) => (i % 2 ? 4 : -4), to: 0 },
          ease: spring({ bounce: 0.45, duration: 600 }),
          delay: stagger(60, { start: 120 }),
          onComplete: () => release(chips),
        });
      }),
    });
  });
}

// A hovered chip sends a small bounce out to the rest of its row, smaller the further it travels.
function ripple(chips, from) {
  animate(chips, {
    y: [
      { to: (c, i) => -Math.max(2, 8 - Math.abs(i - from) * 2), duration: 130, ease: 'out(2)' },
      { to: 0, ease: spring({ bounce: 0.5, duration: 480 }) },
    ],
    delay: stagger(40, { from }),
    onComplete: () => release(chips, ['transform']),
  });
}

/* ---------- Contact: "Let's build." drops in ---------- */
function finale() {
  const type = $('.finale__type');
  const lines = $$('.finale__type .ln');
  const pills = $$('.finale__bar > *');
  if (!type || !lines.length) return;
  const words = lines.map(ln => ln.firstElementChild);
  words.forEach(w => w.style.removeProperty('--rise'));    // in case main.js's first frame already set it
  // accessible (the default) keeps one hidden copy of each word for screen readers and hides the letters
  const chars = words.map(w => splitText(w, { chars: { class: 'fch' } }).chars);
  if (!ahead(type)) return;
  set(chars.flat(), { opacity: 0 });
  set(pills, { opacity: 0 });
  // Each line drops once half of it is on screen: the heading is taller than most of the viewport,
  // so one trigger for both lines would either leave a blank band or land the second line out of sight.
  lines.forEach((ln, k) => onScroll({
    target: ln, enter: 'bottom 50%', repeat: false,
    onEnter: once(() => drop(chars[k], k === lines.length - 1 ? pills : [])),
  }));
}

function drop(chars, pills) {
  // Each line keeps its overflow:hidden mask, so a letter enters from the top of its own line, never across the other.
  const size = parseFloat(getComputedStyle(chars[0]).fontSize);
  const fall = -size * 1.05;
  const hop = -size * 0.035;
  busy(pills, true);
  const tl = createTimeline({ onComplete: () => { release(chars); release(pills); } });
  tl.add(chars, {
    opacity: { to: 1, duration: 60 },
    // falls with gravity, lands, hops once
    y: [
      { from: fall, to: 0, duration: 460, ease: 'in(3)' },
      { to: hop, duration: 140, ease: 'out(2)' },
      { to: 0, duration: 170, ease: 'in(2)' },
    ],
    // squashes on the landing, from the baseline
    scaleY: [
      { to: 1, duration: 460 },
      { to: 0.8, duration: 70, ease: 'out(2)' },
      { to: 1.05, duration: 140, ease: 'out(2)' },
      { to: 1, duration: 160, ease: 'in(2)' },
    ],
    rotate: { from: (c, i) => (i % 2 ? 1 : -1) * (4 + (i * 5) % 6), to: 0, duration: 520, ease: 'out(3)' },
  }, stagger(55));
  if (!pills.length) return;
  tl.label('buttons', '-=320');
  tl.add(pills, {
    opacity: { to: 1, duration: 200 },
    scale: { from: 0.6, to: 1 },
    y: { from: 18, to: 0 },
    ease: spring({ bounce: 0.45, duration: 520 }),
  }, stagger(50, { start: 'buttons' }));
}
