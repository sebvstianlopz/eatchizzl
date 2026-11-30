import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { EN, STRINGS } from '../js/i18n.js';

const root = new URL('../', import.meta.url);
const pages = readdirSync(root).filter((f) => f.endsWith('.html'));

function keysIn(html) {
  const keys = new Set();
  for (const [, key] of html.matchAll(/data-i18n="([^"]+)"/g)) keys.add(key);
  for (const [, spec] of html.matchAll(/data-i18n-attr="([^"]+)"/g)) {
    for (const pair of spec.split(',')) keys.add(pair.split(':')[1].trim());
  }
  return keys;
}

test('there are four pages', () => {
  assert.deepEqual(pages.sort(), ['index.html', 'menu.html', 'nosotros.html', 'reservar.html']);
});

for (const page of pages) {
  test(`${page}: every translation key has English text`, () => {
    const html = readFileSync(new URL(page, root), 'utf8');
    const missing = [...keysIn(html)].filter((k) => !(k in EN));
    assert.deepEqual(missing, []);
  });
}

test('no unused English keys', () => {
  const used = new Set(pages.flatMap((p) => [...keysIn(readFileSync(new URL(p, root), 'utf8'))]));
  assert.deepEqual(Object.keys(EN).filter((k) => !used.has(k)), []);
});

test('script strings exist in both languages', () => {
  assert.deepEqual(Object.keys(STRINGS.en).sort(), Object.keys(STRINGS.es).sort());
});

test('pages use the brand name Chizzl (the Instagram handle may differ)', () => {
  for (const page of pages) {
    const html = readFileSync(new URL(page, root), 'utf8')
      .replaceAll('instagram.com/eatchizzl', '')
      .replaceAll('@eatchizzl', '');
    assert.doesNotMatch(html, /eatchizzl/i, page);
    assert.match(html, /Chizzl/);
  }
  const text = JSON.stringify(EN) + JSON.stringify(STRINGS);
  assert.doesNotMatch(text, /eatchizzl/i);
});
