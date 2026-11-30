import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  SCRUB_VH,
  RUNWAY_VH,
  RELEASE_VH,
  CANVAS,
  clamp,
  seg,
  progressFromTop,
  smoothStep,
  coverScale,
  frameState,
  TILES,
  CORNERS,
} from '../js/atlas-math.js';

const close = (a, b, eps = 1e-6) => assert.ok(Math.abs(a - b) < eps, `${a} ≉ ${b}`);

test('runway geometry matches the spec', () => {
  assert.equal(SCRUB_VH, 325);
  assert.equal(RUNWAY_VH, 376.25);
  assert.equal(RELEASE_VH, 276.25);
  assert.deepEqual(CANVAS, { width: 1440, height: 760, originX: 704, originY: 380 });
});

test('progress = clamp(-top / (3.25 × viewport height), 0, 1)', () => {
  assert.equal(progressFromTop(100, 1000), 0); // section still below the top
  assert.equal(progressFromTop(0, 1000), 0);
  close(progressFromTop(-1625, 1000), 0.5);
  assert.equal(progressFromTop(-3250, 1000), 1);
  assert.equal(progressFromTop(-5000, 1000), 1);
});

test('seg maps a sub-range of progress to 0–1', () => {
  assert.equal(seg(0.05, 0.05, 0.4), 0);
  close(seg(0.225, 0.05, 0.4), 0.5);
  assert.equal(seg(0.9, 0.05, 0.4), 1);
  assert.equal(clamp(-1, 0, 1), 0);
});

test('exponential smoothing at 10/s converges and never overshoots', () => {
  let s = 0;
  for (let i = 0; i < 60; i++) {
    const next = smoothStep(s, 1, 1 / 60);
    assert.ok(next >= s && next <= 1);
    s = next;
  }
  close(s, 1 - Math.exp(-10), 1e-3); // after 1 s: 1 − e^(−10)
  assert.equal(smoothStep(0.99999, 1, 1 / 60), 1); // snaps when within tolerance
  // Reversal works the same way.
  assert.ok(smoothStep(1, 0, 1 / 60) < 1);
});

test('coverScale = max(width / 1440, height / 760)', () => {
  close(coverScale(1440, 760), 1);
  close(coverScale(1440, 1000), 1000 / 760);
  close(coverScale(2880, 760), 2);
});

test('start of the runway: everything in place, mosaic fully clipped and enlarged', () => {
  const f = frameState(0, 1440, 1000);
  assert.equal(f.brand.opacity, 1);
  assert.equal(f.headline.opacity, 1);
  f.corners.forEach((c) => { assert.equal(c.opacity, 1); assert.equal(c.x, 0); assert.equal(c.y, 0); });
  assert.equal(f.mosaic.inset, 50);
  close(f.mosaic.scale, 90 / 49);
  assert.equal(f.phrase.split, 0);
  assert.equal(f.phrase.center, 0);
});

test('corner fragments exit toward their own corners over .05–.40 by ±60vw/±60vh', () => {
  const f = frameState(0.4, 1000, 800);
  const byCorner = Object.fromEntries(f.corners.map((c, i) => [CORNERS[i].corner, c]));
  assert.deepEqual(byCorner.tl, { opacity: 0, x: -600, y: -480 });
  assert.deepEqual(byCorner.tr, { opacity: 0, x: 600, y: -480 });
  assert.deepEqual(byCorner.bl, { opacity: 0, x: -600, y: 480 });
  assert.deepEqual(byCorner.br, { opacity: 0, x: 600, y: 480 });
  const mid = frameState(0.225, 1000, 800).corners[0];
  close(mid.opacity, 0.5);
});

test('brand exits over .05–.20, headline over .08–.35', () => {
  assert.equal(frameState(0.2, 1440, 1000).brand.opacity, 0);
  assert.ok(frameState(0.2, 1440, 1000).headline.opacity > 0);
  assert.equal(frameState(0.35, 1440, 1000).headline.opacity, 0);
});

test('phrase centers over .08–.35, then its words separate ±60vw over .35–.85', () => {
  assert.equal(frameState(0.35, 1000, 800).phrase.center, 1);
  assert.equal(frameState(0.35, 1000, 800).phrase.split, 0);
  const end = frameState(0.85, 1000, 800).phrase;
  assert.equal(end.left, -600);
  assert.equal(end.right, 600);
});

test('mosaic opens (inset 50%→0, scale 90/49→1) while the words separate', () => {
  const mid = frameState(0.6, 1440, 1000).mosaic;
  close(mid.inset, 25);
  close(mid.scale, 90 / 49 + (1 - 90 / 49) * 0.5);
  const done = frameState(1, 1440, 1000).mosaic;
  assert.equal(done.inset, 0);
  assert.equal(done.scale, 1);
});

test('ten tiles from three photos fit inside the 1440×760 canvas without overlap', () => {
  assert.equal(TILES.length, 10);
  assert.deepEqual([...new Set(TILES.map((t) => t.img))].sort(), [0, 1, 2]);
  for (const t of TILES) {
    assert.ok(t.x >= 0 && t.y >= 0 && t.x + t.w <= 1440 && t.y + t.h <= 760, JSON.stringify(t));
  }
  for (let i = 0; i < TILES.length; i++) {
    for (let j = i + 1; j < TILES.length; j++) {
      const a = TILES[i], b = TILES[j];
      const overlap = a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
      assert.ok(!overlap, `tiles ${i} and ${j} overlap`);
    }
  }
});

test('every crop zooms in (≥ 1) and never shrinks a photo inside its frame', () => {
  for (const c of [...TILES, ...CORNERS]) assert.ok((c.zoom ?? 1) >= 1, JSON.stringify(c));
});

test('four corner fragments, one per corner', () => {
  assert.deepEqual(CORNERS.map((c) => c.corner).sort(), ['bl', 'br', 'tl', 'tr']);
});
