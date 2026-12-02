import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { CONFIG } from '../js/config.js';

const root = new URL('../', import.meta.url);
const pages = readdirSync(root).filter((f) => f.endsWith('.html'));

test('the WhatsApp and phone number is (787) 379-4219', () => {
  assert.equal(CONFIG.whatsapp, '17873794219');
  assert.equal(CONFIG.phone, '+17873794219');
  assert.equal(CONFIG.phoneDisplay, '(787) 379-4219');
});

// Pages carry the number in plain HTML too (works without JavaScript, read by Google),
// so it must match config.js everywhere.
for (const page of pages) {
  test(`${page}: every WhatsApp, phone and Google number matches config.js`, () => {
    const html = readFileSync(new URL(page, root), 'utf8');
    for (const [, n] of html.matchAll(/wa\.me\/(\d+)/g)) assert.equal(n, CONFIG.whatsapp);
    for (const [, n] of html.matchAll(/tel:(\+?\d+)/g)) assert.equal(n, CONFIG.phone);
    for (const [, n] of html.matchAll(/"telephone":\s*"([^"]+)"/g)) assert.equal(n, CONFIG.phone);
    for (const [, n] of html.matchAll(/data-phone-text>([^<]+)</g)) assert.equal(n, CONFIG.phoneDisplay);
  });
}

test('Postmates link is set in config and is an https URL', () => {
  assert.match(CONFIG.postmates, /^https:\/\//);
});

for (const page of pages) {
  test(`${page}: every Postmates link matches config.js and opens safely`, () => {
    const html = readFileSync(new URL(page, root), 'utf8');
    const links = [...html.matchAll(/<a\b[^>]*\bdata-postmates\b[^>]*>/g)].map((m) => m[0]);
    assert.ok(links.length > 0, 'page has at least one Postmates link');
    for (const tag of links) {
      assert.equal(tag.match(/href="([^"]+)"/)?.[1], CONFIG.postmates);
      assert.match(tag, /target="_blank"/);
      assert.match(tag, /rel="noopener"/);
    }
  });
}
