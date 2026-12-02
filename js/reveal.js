// Section motion: one-time entrances and scroll-linked effects, driven by data attributes.
//
// Entrances (play once per page view, when the element is ~15% into the viewport):
//   data-reveal="ink"      poster headline: each rendered line rises out of a mask
//   data-reveal="lines"    paragraph: each rendered line fades up 8px
//   data-reveal="fade"     opacity + small rise
//   data-reveal="plate"    a photo lands: rise, slight turn, scale
//   data-reveal="curtain"  a framed photo opens left → right while the image settles
//   data-reveal="rows"     list rows: dividers draw left → right, content fades in
//   data-reveal="stagger" data-stagger="plate|fade"  children enter one after another
//   data-delay="120"       extra delay in ms; data-order="0,2,1" custom stagger order
//
// Scroll-linked (reversible, smoothed at 10/s like the mosaic):
//   data-scrub="craft|watermark|drift|steps"
//
// CSS (css/motion.css) owns every visual state; this file only adds classes and variables.
import { smoothStep } from './atlas-math.js';
import {
  viewProgress,
  craftLineOpacity,
  watermarkOffset,
  driftOffset,
  stepsProgress,
  groupWordsIntoLines,
  staggerOrder,
} from './motion-math.js';

const LINE_STAGGER = { ink: 90, lines: 80 };
const LINE_DURATION = { ink: 900, lines: 700 };

export function initReveal(root = document) {
  const html = root.documentElement;
  html.classList.add('motion-ready');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cleanups = [];

  // ── Entrances ────────────────────────────────────────────
  const entrances = [...root.querySelectorAll('[data-reveal]')];
  entrances.forEach((el) => {
    if (el.dataset.delay) el.style.setProperty('--delay', `${Number(el.dataset.delay)}ms`);
    if (el.dataset.reveal === 'stagger' || el.dataset.reveal === 'rows') {
      const kids = [...el.children];
      staggerOrder(kids.length, el.dataset.order).forEach((n, i) => kids[i].style.setProperty('--i', n));
    }
  });

  function splitLines(el, mode) {
    const text = el.textContent.trim().replace(/\s+/g, ' ');
    const words = text.split(' ');
    el.textContent = '';
    const probes = words.map((w) => {
      const s = document.createElement('span');
      s.textContent = w;
      s.style.display = 'inline-block';
      el.append(s, ' ');
      return s;
    });
    const lines = groupWordsIntoLines(words, probes.map((s) => s.offsetTop));
    el.textContent = '';
    lines.forEach((ws, i) => {
      const line = document.createElement('span');
      line.className = `${mode}-line`;
      const inner = document.createElement('span');
      inner.className = `${mode}-line__inner`;
      inner.style.setProperty('--line', i);
      inner.textContent = ws.join(' ');
      line.append(inner);
      el.append(line, ' ');
    });
    // Once played, put the plain text back so wrapping and language switches behave normally.
    const total = (Number(el.dataset.delay) || 0) + (lines.length - 1) * LINE_STAGGER[mode] + LINE_DURATION[mode] + 80;
    setTimeout(() => {
      if (el.querySelector(`.${mode}-line`)) el.textContent = text;
    }, total);
  }

  function play(el) {
    const mode = el.dataset.reveal;
    if ((mode === 'ink' || mode === 'lines') && !reduced) {
      splitLines(el, mode);
      void el.offsetHeight; // commit the hidden line state before revealing
    }
    el.classList.add('is-in');
    // Clear entrance delays afterwards so hovers respond immediately.
    setTimeout(() => el.classList.add('is-done'), 2400);
  }

  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      play(e.target);
    }),
    { rootMargin: '0px 0px -15% 0px' },
  );
  entrances.forEach((el) => io.observe(el));
  cleanups.push(() => io.disconnect());

  // ── Scroll-linked ────────────────────────────────────────
  const scrubs = reduced ? [] : [...root.querySelectorAll('[data-scrub]')].map((el) => ({ el, value: null }));
  const visible = new Set();
  let frame = 0;
  let last = 0;

  const APPLY = {
    craft(el, p) {
      [...el.querySelectorAll('.craft__line span')].forEach((s, i) => { s.style.opacity = craftLineOpacity(p, i); });
    },
    watermark(el, p) {
      el.querySelector('.cta-band__mark')?.style.setProperty('transform', `translateY(${watermarkOffset(p)}%)`);
    },
    drift(el, p) {
      // `translate` is independent of `transform`, so the drift never fights the landing animation.
      el.querySelectorAll('[data-depth]').forEach((img) => {
        img.style.translate = `0 ${driftOffset(p, Number(img.dataset.depth)).toFixed(2)}px`;
      });
    },
  };

  function update(now) {
    const dt = Math.min(0.1, (now - last) / 1000 || 0);
    last = now;
    let moving = false;
    for (const s of scrubs) {
      if (!visible.has(s.el)) continue;
      const r = s.el.getBoundingClientRect();
      const kind = s.el.dataset.scrub;
      if (kind === 'steps') {
        const steps = [...s.el.querySelectorAll('.step')];
        const st = stepsProgress(r, steps.map((n) => { const b = n.getBoundingClientRect(); return b.top + b.height / 2; }), innerHeight);
        s.value = s.value === null ? st.progress : smoothStep(s.value, st.progress, dt);
        s.el.style.setProperty('--steps-progress', s.value);
        steps.forEach((n, i) => n.classList.toggle('is-lit', st.lit[i]));
        if (s.value !== st.progress) moving = true;
        continue;
      }
      const target = viewProgress(r.top, r.height, innerHeight);
      s.value = s.value === null ? target : smoothStep(s.value, target, dt);
      if (s.value !== target) moving = true;
      APPLY[kind]?.(s.el, s.value);
    }
    frame = visible.size || moving ? requestAnimationFrame(update) : 0;
  }

  function wake() {
    if (!frame) { last = performance.now(); frame = requestAnimationFrame(update); }
  }

  if (scrubs.length) {
    const sio = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? visible.add(e.target) : visible.delete(e.target)));
      if (visible.size) wake();
    }, { rootMargin: '10% 0px' });
    scrubs.forEach((s) => sio.observe(s.el));
    cleanups.push(() => sio.disconnect(), () => cancelAnimationFrame(frame));
  }

  return { destroy: () => cleanups.forEach((fn) => fn()) };
}
