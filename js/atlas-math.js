// Pure math for the scroll-driven mosaic reveal (no DOM). Unit-tested in tests/atlas-math.test.js.
//
// Mechanism: a 376.25vh runway holds a 100vh sticky frame. Over 325vh of scrolling,
// progress p goes 0→1 and drives every layer; the frame releases after 276.25vh.

export const SCRUB_VH = 325;
export const RUNWAY_VH = 376.25; // 325vh scrub × pinEnd .85 + 100vh sticky content
export const RELEASE_VH = RUNWAY_VH - 100;
export const CANVAS = { width: 1440, height: 760, originX: 704, originY: 380 };
export const SMOOTHING_RATE = 10; // per second

const START_SCALE = 90 / 49;
const PHRASE_SPLIT_VW = 0.6;
const CORNER_EXIT = 0.6; // ±60vw / ±60vh

export const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
export const lerp = (a, b, t) => a + (b - a) * t;
/** Progress through the sub-range [a, b], clamped to 0–1. */
export const seg = (p, a, b) => clamp((p - a) / (b - a), 0, 1);

/** p = clamp(-runwayTop / (3.25 · viewportHeight), 0, 1) */
export const progressFromTop = (runwayTop, viewportHeight) =>
  clamp(-runwayTop / ((SCRUB_VH / 100) * viewportHeight), 0, 1);

/** Exponential smoothing toward target: s + (target − s)(1 − e^(−rate·dt)). Snaps when close. */
export function smoothStep(current, target, dt, rate = SMOOTHING_RATE) {
  const next = current + (target - current) * (1 - Math.exp(-rate * dt));
  return Math.abs(target - next) < 1e-4 ? target : next;
}

export const coverScale = (width, height) => Math.max(width / CANVAS.width, height / CANVAS.height);

// Ten editorial crops from three photos, on the 1440×760 canvas (16px gutters).
// pos = the area shown (object-position); zoom scales in from that point so each repeat is a distinct detail.
// img 0 = top-down spread (fries, radish, sauces, glazed chicken, cucumber; logo top right)
// img 1 = shared table (beers, chicken, fries, tteokbokki; caption bottom left)
// img 2 = bingsu in the dining room (neon sign top left, bowls below)
export const TILES = [
  { x: 0, y: 0, w: 336, h: 372, img: 0, pos: '16% 94%', zoom: 1.7 },   // glazed chicken
  { x: 0, y: 388, w: 160, h: 372, img: 0, pos: '8% 42%', zoom: 1.3 },   // pickled radish
  { x: 176, y: 388, w: 160, h: 372, img: 2, pos: '24% 16%', zoom: 1.7 }, // neon sign
  { x: 352, y: 0, w: 352, h: 240, img: 2, pos: '40% 74%', zoom: 1.6 },  // strawberry bingsu
  { x: 352, y: 256, w: 352, h: 504, img: 0, pos: '86% 52%', zoom: 1.6 }, // sauce cups
  { x: 720, y: 0, w: 368, h: 504, img: 1, pos: '50% 28%', zoom: 1.35 },  // beers and chicken
  { x: 720, y: 520, w: 368, h: 240, img: 1, pos: '96% 84%', zoom: 1.8 }, // tteokbokki
  { x: 1104, y: 0, w: 336, h: 240, img: 0, pos: '18% 6%', zoom: 1.7 },  // fries
  { x: 1104, y: 256, w: 336, h: 248, img: 2, pos: '90% 74%', zoom: 1.7 }, // mango bingsu
  { x: 1104, y: 520, w: 336, h: 240, img: 0, pos: '66% 94%', zoom: 1.9 }, // cucumber
];

// Four photographic fragments that start in the frame's corners and leave toward them.
export const CORNERS = [
  { corner: 'tl', img: 1, pos: '45% 10%', zoom: 1.2, dx: -1, dy: -1 },  // beers
  { corner: 'tr', img: 2, pos: '50% 74%', zoom: 1.3, dx: 1, dy: -1 },  // bingsu
  { corner: 'bl', img: 0, pos: '20% 92%', zoom: 1.5, dx: -1, dy: 1 },  // glazed chicken
  { corner: 'br', img: 0, pos: '82% 50%', zoom: 1.5, dx: 1, dy: 1 },   // sauces
];

/** Every layer's state for progress p in a frame of vw × vh pixels. */
export function frameState(p, vw, vh) {
  const corner = seg(p, 0.05, 0.4);
  const brand = seg(p, 0.05, 0.2);
  const headline = seg(p, 0.08, 0.35);
  const split = seg(p, 0.35, 0.85);
  const reveal = seg(p, 0.35, 0.85); // mosaic opens while the words separate
  const round = (n) => Math.round(n * 1000) / 1000 + 0; // +0 turns -0 into 0

  return {
    corners: CORNERS.map(({ dx, dy }) => ({
      opacity: round(1 - corner),
      x: round(dx * corner * CORNER_EXIT * vw),
      y: round(dy * corner * CORNER_EXIT * vh),
    })),
    brand: { opacity: 1 - brand, y: -brand * 0.08 * vh },
    headline: { opacity: 1 - headline, y: -headline * 0.12 * vh },
    phrase: {
      center: headline, // 0 = resting below the headline, 1 = vertically centered
      split,
      left: round(-split * PHRASE_SPLIT_VW * vw),
      right: round(split * PHRASE_SPLIT_VW * vw),
    },
    mosaic: { inset: 50 * (1 - reveal), scale: lerp(START_SCALE, 1, reveal) },
  };
}
