// Scroll-driven mosaic reveal controller (home page), scoped to one <section data-atlas>.
//
// Motion follows the source mechanism (see js/atlas-math.js). Adaptation note: the source
// eases with zero-bounce springs (visualDuration .6); this controller uses dependency-free
// exponential smoothing at 10/s, which is close but not an identical trajectory.
import { progressFromTop, smoothStep, coverScale, frameState, TILES, CORNERS } from './atlas-math.js';

// The restaurant's own photos (≤ 865px wide), loaded at full size for every tile:
// 1 = top-down spread with sauces, 2 = shared table with tteokbokki and beers, 3 = bingsu in the dining room.
const SOURCES = [1, 2, 3].map((n) => `assets/images/atlas-${n}-lg.webp`);
const PREVIEW_SECONDS = 3.6; // mobile "Preview reveal": same frames, played over time
const DESKTOP_QUERY = '(min-width: 64rem)';
const REDUCED_QUERY = '(prefers-reduced-motion: reduce)';

/**
 * @param {HTMLElement} section
 * @param {{ text: (key: string) => string }} options  text lookup for the current language
 */
export function createAtlas(section, { text }) {
  const $ = (sel) => section.querySelector(sel);
  const el = {
    runway: $('.atlas__runway'),
    stage: $('[data-atlas-stage]'),
    mosaic: $('[data-atlas-mosaic]'),
    canvas: $('[data-atlas-canvas]'),
    corners: $('[data-atlas-corners]'),
    brand: $('[data-atlas-brand]'),
    headline: $('[data-atlas-headline]'),
    phrase: $('[data-atlas-phrase]'),
    left: $('[data-atlas-left]'),
    right: $('[data-atlas-right]'),
    controls: $('[data-atlas-controls]'),
    preview: $('[data-atlas-preview]'),
    skip: $('[data-atlas-skip]'),
    pause: $('[data-atlas-pause]'),
    replay: $('[data-atlas-replay]'),
  };

  const state = {
    ready: false,
    mode: 'mobile', // desktop | mobile | reduced
    progress: 0, // target progress (scroll or preview clock)
    smoothed: 0, // rendered progress
    paused: false,
    previewing: false,
    previewElapsed: 0,
    hasPlayed: false,
    visible: false,
    stage: { w: 0, h: 0 },
  };

  const mqDesktop = matchMedia(DESKTOP_QUERY);
  const mqReduced = matchMedia(REDUCED_QUERY);
  let frame = 0;
  let lastTime = 0;
  let tiles = [];
  let cornerImgs = [];

  // ── Media ──────────────────────────────────────────────────
  // A crop = a clipping frame around the photo. object-position picks the area and
  // `zoom` scales into it (from that same point), so each repeat shows a different detail.
  function makeCrop({ img, pos, zoom = 1 }, className) {
    const frame = document.createElement('span');
    frame.className = className;
    const photo = new Image();
    photo.className = 'atlas__img';
    photo.decoding = 'async';
    photo.alt = '';
    photo.src = SOURCES[img];
    Object.assign(photo.style, { objectPosition: pos, transformOrigin: pos, transform: `scale(${zoom})` });
    frame.dataset.img = img;
    frame.append(photo);
    return frame;
  }

  function buildMedia() {
    const seen = new Set();
    tiles = TILES.map((t) => {
      const node = makeCrop(t, 'atlas__tile');
      Object.assign(node.style, { left: `${t.x}px`, top: `${t.y}px`, width: `${t.w}px`, height: `${t.h}px` });
      // Describe each photo once; repeats are decorative crops.
      if (!seen.has(t.img)) { seen.add(t.img); node.dataset.describe = 'true'; }
      return node;
    });
    cornerImgs = CORNERS.map((c) => {
      const node = makeCrop(c, 'atlas__corner');
      node.dataset.corner = c.corner;
      return node;
    });
    el.canvas.replaceChildren(...tiles);
    el.corners.replaceChildren(...cornerImgs);
    labelImages();
    const photos = [...tiles, ...cornerImgs].map((frame) => frame.firstChild);
    return Promise.all(photos.map((photo) => photo.decode().catch(() => {})));
  }

  function labelImages() {
    tiles.forEach((frame) => {
      frame.firstChild.alt = frame.dataset.describe ? text(`atlas.alt${Number(frame.dataset.img) + 1}`) : '';
    });
  }

  // ── Mode ───────────────────────────────────────────────────
  function applyMode() {
    const mode = mqReduced.matches ? 'reduced' : mqDesktop.matches ? 'desktop' : 'mobile';
    const changed = mode !== state.mode;
    state.mode = mode;
    section.dataset.mode = mode;
    state.previewing = false;
    state.paused = false;
    if (mode === 'reduced') {
      state.progress = state.smoothed = 1;
    } else if (mode === 'mobile' && changed) {
      state.progress = state.smoothed = 0;
    } else if (mode === 'desktop') {
      state.progress = state.smoothed = scrollProgress();
    }
    el.controls.hidden = mode === 'reduced';
    measure();
    labelControls();
    render();
    wake();
  }

  function measure() {
    const r = el.stage.getBoundingClientRect();
    state.stage = { w: r.width, h: r.height };
  }

  const scrollProgress = () => progressFromTop(el.runway.getBoundingClientRect().top, innerHeight);

  // ── Update & render ────────────────────────────────────────
  function update(dt) {
    if (state.mode === 'desktop') {
      state.progress = scrollProgress();
    } else if (state.mode === 'mobile' && state.previewing && !state.paused) {
      state.previewElapsed += dt;
      const t = Math.min(1, state.previewElapsed / PREVIEW_SECONDS);
      state.progress = t;
      if (t === 1) state.previewing = false;
    }
    if (!state.paused) state.smoothed = smoothStep(state.smoothed, state.progress, dt);
  }

  function render() {
    const { w, h } = state.stage;
    if (!w || !h) return;
    const f = frameState(state.smoothed, innerWidth, innerHeight);

    // Mosaic: clip inset 50%→0 and scale 90/49→1, on top of the cover scale.
    el.mosaic.style.clipPath = `inset(${f.mosaic.inset}%)`;
    el.canvas.style.transform = `scale(${coverScale(w, h) * f.mosaic.scale})`;

    cornerImgs.forEach((img, i) => {
      const c = f.corners[i];
      img.style.opacity = c.opacity;
      img.style.transform = `translate(${c.x}px, ${c.y}px)`;
    });

    el.brand.style.opacity = f.brand.opacity;
    el.brand.style.transform = `translateY(${f.brand.y}px)`;
    el.headline.style.opacity = f.headline.opacity;
    el.headline.style.transform = `translateY(calc(-50% + ${f.headline.y}px))`;

    // The phrase rests below the headline, then moves to the vertical center.
    const rest = (state.mode === 'desktop' ? 0.2 : 0.17) * h;
    el.phrase.style.transform = `translateY(calc(-50% + ${(1 - f.phrase.center) * rest}px))`;
    el.left.style.transform = `translateX(${f.phrase.left}px)`;
    el.right.style.transform = `translateX(${f.phrase.right}px)`;
  }

  // ── Loop: runs only while the section is near the viewport or a preview plays ──
  function tick(now) {
    const dt = Math.min(0.1, (now - lastTime) / 1000 || 0);
    lastTime = now;
    update(dt);
    render();
    const settled = state.smoothed === state.progress && !state.previewing;
    frame = state.visible || !settled ? requestAnimationFrame(tick) : 0;
  }

  function wake() {
    if (!state.ready || frame || state.mode === 'reduced') return;
    lastTime = performance.now();
    frame = requestAnimationFrame(tick);
  }

  // ── Controls ───────────────────────────────────────────────
  // The pause button's name says what it will do (Pause ↔ Play); its icon matches.
  function labelControls() {
    const label = text(state.paused ? 'atlas.play' : 'atlas.pause');
    el.pause.querySelector('[data-atlas-pause-label]').textContent = label;
    el.pause.setAttribute('aria-label', label);
    el.pause.querySelector('[data-atlas-pause-icon]').setAttribute('href', `assets/icons.svg#${state.paused ? 'play' : 'pause'}`);
    // On phones the preview button doubles as Replay once the reveal has played.
    el.preview.textContent = text(state.hasPlayed ? 'atlas.replay' : 'atlas.preview');
  }

  function play() {
    state.previewElapsed = 0;
    state.progress = state.smoothed = 0;
    state.previewing = true;
    state.paused = false;
    state.hasPlayed = true;
    labelControls();
    wake();
  }

  function onClick(e) {
    const btn = e.target.closest('button');
    if (!btn || !el.controls.contains(btn)) return;
    if (btn === el.preview) play();
    else if (btn === el.pause) {
      state.paused = !state.paused;
      labelControls();
      wake();
    } else if (btn === el.skip) {
      if (state.mode === 'desktop') {
        // Leave the pinned runway: land on the next section.
        const end = scrollY + section.getBoundingClientRect().bottom - parseFloat(getComputedStyle(section).getPropertyValue('--header-h') || 68);
        scrollTo({ top: end, behavior: 'instant' });
      } else {
        state.previewing = false;
        state.progress = state.smoothed = 1;
        render();
      }
    } else if (btn === el.replay) {
      if (state.mode === 'desktop') {
        state.paused = false;
        labelControls();
        scrollTo({ top: scrollY + el.runway.getBoundingClientRect().top, behavior: 'instant' });
        state.progress = state.smoothed = 0;
        render();
        wake();
      } else {
        play();
      }
    }
  }

  // ── Observers & listeners ──────────────────────────────────
  const io = new IntersectionObserver(([entry]) => {
    state.visible = entry.isIntersecting;
    if (state.visible) wake();
  }, { rootMargin: '25% 0px' });
  const ro = new ResizeObserver(() => { measure(); render(); });
  const onMedia = () => applyMode();

  async function init() {
    section.dataset.mode = state.mode;
    applyMode();
    el.controls.addEventListener('click', onClick);
    mqDesktop.addEventListener('change', onMedia);
    mqReduced.addEventListener('change', onMedia);
    await buildMedia();
    state.ready = true;
    section.classList.add('is-ready');
    io.observe(section);
    ro.observe(el.stage);
    applyMode();
  }

  function destroy() {
    cancelAnimationFrame(frame);
    frame = 0;
    io.disconnect();
    ro.disconnect();
    mqDesktop.removeEventListener('change', onMedia);
    mqReduced.removeEventListener('change', onMedia);
    el.controls.removeEventListener('click', onClick);
    section.classList.remove('is-ready');
    state.ready = false;
  }

  return {
    state,
    init,
    destroy,
    /** Re-apply translated labels after a language change. */
    refreshText() { labelImages(); labelControls(); },
  };
}
