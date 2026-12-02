// Pure math for the section motion (no DOM). Unit-tested in tests/motion-math.test.js.
// Shares clamp/seg/lerp with the mosaic reveal so all scroll-linked motion follows one model.
import { clamp, seg, lerp } from './atlas-math.js';

/**
 * How far an element has travelled through the viewport:
 * 0 when its top meets the viewport bottom, 1 when its bottom leaves the viewport top.
 */
export const viewProgress = (top, height, viewportHeight) =>
  clamp((viewportHeight - top) / (viewportHeight + height), 0, 1);

/** Craft block: line i fills from 25% to solid over its own window; windows follow each other. */
export const craftLineOpacity = (p, i) => lerp(0.25, 1, seg(p, 0.2 + i * 0.12, 0.32 + i * 0.12));

/** Closing band: the 치킨 watermark rises from 20% below to rest (returns a % of its height). */
export const watermarkOffset = (p) => lerp(20, 0, seg(p, 0, 0.55));

const READING_LINE = 0.55; // fraction of the viewport height

/**
 * Process steps: progress of the reading line through the list (0–1) and which steps it has passed.
 * @param {{top: number, height: number}} list  the steps list rect
 * @param {number[]} centers  vertical center of each step (viewport coordinates)
 */
export function stepsProgress(list, centers, viewportHeight) {
  const line = READING_LINE * viewportHeight;
  return {
    progress: clamp((line - list.top) / list.height, 0, 1),
    lit: centers.map((c) => c <= line),
  };
}

/** Groups words into rendered lines, given each word's top offset (tolerates sub-pixel jitter). */
export function groupWordsIntoLines(words, tops) {
  const lines = [];
  let lineTop = null;
  words.forEach((word, i) => {
    if (lineTop === null || Math.abs(tops[i] - lineTop) > 2) {
      lines.push([]);
      lineTop = tops[i];
    }
    lines.at(-1).push(word);
  });
  return lines;
}

/** Stagger index per child: natural order, or a custom "0,2,1" order when valid. */
export function staggerOrder(count, custom = '') {
  const natural = Array.from({ length: count }, (_, i) => i);
  const order = String(custom).split(',').map((n) => Number(n.trim()));
  const valid = order.length === count && [...order].sort((a, b) => a - b).every((n, i) => n === i);
  return valid ? order : natural;
}

/** Story dishes: each drifts from +depth to −depth px as the section passes (depth varies per dish). */
export const driftOffset = (p, depth) => lerp(depth, -depth, p);
