import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  viewProgress,
  craftLineOpacity,
  watermarkOffset,
  stepsProgress,
  groupWordsIntoLines,
  staggerOrder,
} from '../js/motion-math.js';

const close = (a, b, eps = 1e-6) => assert.ok(Math.abs(a - b) < eps, `${a} ≉ ${b}`);

test('viewProgress: 0 when the element top reaches the viewport bottom, 1 when its bottom leaves the top', () => {
  assert.equal(viewProgress(1000, 400, 1000), 0); // top at the bottom edge
  assert.equal(viewProgress(1200, 400, 1000), 0); // still below
  close(viewProgress(300, 400, 1000), 0.5); // halfway through its 1400px journey
  assert.equal(viewProgress(-400, 400, 1000), 1); // bottom at the top edge
  assert.equal(viewProgress(-900, 400, 1000), 1);
});

test('craft lines fill one after another, from 25% to solid, and reverse', () => {
  assert.equal(craftLineOpacity(0, 0), 0.25);
  assert.equal(craftLineOpacity(0, 2), 0.25);
  // Line 0 is solid before line 1 starts; line 1 before line 2.
  assert.equal(craftLineOpacity(0.32, 0), 1);
  assert.equal(craftLineOpacity(0.32, 1), 0.25);
  assert.equal(craftLineOpacity(0.44, 1), 1);
  assert.equal(craftLineOpacity(0.56, 2), 1);
  const mid = craftLineOpacity(0.26, 0);
  assert.ok(mid > 0.25 && mid < 1, String(mid));
});

test('watermark rises from 20% below to rest over the first 55% of the band', () => {
  assert.equal(watermarkOffset(0), 20);
  close(watermarkOffset(0.275), 10);
  assert.equal(watermarkOffset(0.55), 0);
  assert.equal(watermarkOffset(1), 0);
});

test('steps: progress line and lit steps follow the reading line (55% down the viewport)', () => {
  const vh = 1000;
  const line = 550;
  // Steps list from 600 to 1100: the reading line hasn't reached it yet.
  let s = stepsProgress({ top: 600, height: 500 }, [650, 750, 850, 950, 1050], vh);
  assert.equal(s.progress, 0);
  assert.deepEqual(s.lit, [false, false, false, false, false]);
  // Scrolled 300px: list 300..800; reading line at 550 → halfway.
  s = stepsProgress({ top: 300, height: 500 }, [350, 450, 550, 650, 750], vh);
  close(s.progress, (line - 300) / 500);
  assert.deepEqual(s.lit, [true, true, true, false, false]);
  // Fully past.
  s = stepsProgress({ top: -200, height: 500 }, [-150, -50, 50, 150, 250], vh);
  assert.equal(s.progress, 1);
  assert.deepEqual(s.lit, [true, true, true, true, true]);
});

test('words are grouped into lines by their vertical position', () => {
  assert.deepEqual(
    groupWordsIntoLines(['TRES', 'GLASEADOS,', 'EL', 'MISMO', 'CRUJIDO.'], [0, 0, 88, 88, 88]),
    [['TRES', 'GLASEADOS,'], ['EL', 'MISMO', 'CRUJIDO.']],
  );
  // Sub-pixel jitter on the same line does not split it.
  assert.deepEqual(groupWordsIntoLines(['A', 'B'], [10, 10.6]), [['A', 'B']]);
  assert.deepEqual(groupWordsIntoLines([], []), []);
});

test('staggerOrder: natural order by default, custom order when given', () => {
  assert.deepEqual(staggerOrder(3), [0, 1, 2]);
  assert.deepEqual(staggerOrder(3, '0,2,1'), [0, 2, 1]);
  assert.deepEqual(staggerOrder(3, 'nonsense'), [0, 1, 2]); // invalid → natural
});

test('drift: each dish moves from +depth to −depth px as the story passes through the viewport', async () => {
  const { driftOffset } = await import('../js/motion-math.js');
  assert.equal(driftOffset(0, 24), 24);
  assert.equal(driftOffset(0.5, 24), 0);
  assert.equal(driftOffset(1, 24), -24);
  assert.equal(driftOffset(0.25, -12), -6); // negative depth drifts the other way
});
