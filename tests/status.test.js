import { test } from 'node:test';
import assert from 'node:assert/strict';
import { openStatus, statusText } from '../js/status.js';

// Closed Monday; noon–9 p.m. Tue–Thu; noon–10 p.m. Fri–Sat; noon–8 p.m. Sunday.
const HOURS = {
  0: { open: '12:00', close: '20:00' },
  1: null,
  2: { open: '12:00', close: '21:00' },
  3: { open: '12:00', close: '21:00' },
  4: { open: '12:00', close: '21:00' },
  5: { open: '12:00', close: '22:00' },
  6: { open: '12:00', close: '22:00' },
};
// Puerto Rico is UTC−4 all year. These instants are built in UTC so the tests
// prove the status follows Puerto Rico time, whatever the visitor's own clock says.
const pr = (y, mo, d, h, mi = 0) => new Date(Date.UTC(y, mo - 1, d, h + 4, mi));

test('open mid-shift: closes at 9 p.m.', () => {
  const s = openStatus(HOURS, pr(2026, 12, 2, 14)); // Wednesday 2:00 p.m.
  assert.deepEqual(s, { state: 'open', time: '21:00' });
});

test('closing soon within the last hour', () => {
  assert.deepEqual(openStatus(HOURS, pr(2026, 12, 2, 20, 30)), { state: 'closing-soon', time: '21:00' });
  assert.equal(openStatus(HOURS, pr(2026, 12, 2, 19, 59)).state, 'open');
});

test('before opening: opens today', () => {
  assert.deepEqual(openStatus(HOURS, pr(2026, 12, 2, 10)), { state: 'closed', time: '12:00', day: 'today' });
});

test('after closing: opens tomorrow', () => {
  assert.deepEqual(openStatus(HOURS, pr(2026, 12, 2, 21)), { state: 'closed', time: '12:00', day: 'tomorrow' });
  assert.deepEqual(openStatus(HOURS, pr(2026, 12, 2, 23, 50)), { state: 'closed', time: '12:00', day: 'tomorrow' });
});

test('Sunday night skips closed Monday: opens Tuesday', () => {
  assert.deepEqual(openStatus(HOURS, pr(2026, 12, 6, 21)), { state: 'closed', time: '12:00', day: 2 });
});

test('closed all of Monday: opens tomorrow (Tuesday)', () => {
  assert.deepEqual(openStatus(HOURS, pr(2026, 12, 7, 15)), { state: 'closed', time: '12:00', day: 'tomorrow' });
});

test('Spanish text', () => {
  assert.deepEqual(statusText({ state: 'open', time: '21:00' }, 'es'), { label: 'Abierto ahora', detail: 'cierra a las 9:00 p. m.' });
  assert.deepEqual(statusText({ state: 'closing-soon', time: '21:00' }, 'es'), { label: 'Cierra pronto', detail: 'a las 9:00 p. m.' });
  assert.deepEqual(statusText({ state: 'closed', time: '12:00', day: 'today' }, 'es'), { label: 'Cerrado ahora', detail: 'abre hoy a las 12:00 p. m.' });
  assert.deepEqual(statusText({ state: 'closed', time: '12:00', day: 'tomorrow' }, 'es'), { label: 'Cerrado ahora', detail: 'abre mañana a las 12:00 p. m.' });
  assert.deepEqual(statusText({ state: 'closed', time: '12:00', day: 2 }, 'es'), { label: 'Cerrado ahora', detail: 'abre el martes a las 12:00 p. m.' });
});

test('English text', () => {
  assert.deepEqual(statusText({ state: 'open', time: '21:00' }, 'en'), { label: 'Open now', detail: 'closes at 9:00 PM' });
  assert.deepEqual(statusText({ state: 'closing-soon', time: '21:00' }, 'en'), { label: 'Closing soon', detail: 'at 9:00 PM' });
  assert.deepEqual(statusText({ state: 'closed', time: '12:00', day: 2 }, 'en'), { label: 'Closed now', detail: 'opens Tuesday at 12:00 PM' });
});

test('no hours at all: closed with no next opening', () => {
  const none = { 0: null, 1: null, 2: null, 3: null, 4: null, 5: null, 6: null };
  assert.deepEqual(openStatus(none, pr(2026, 12, 2, 14)), { state: 'closed' });
  assert.deepEqual(statusText({ state: 'closed' }, 'es'), { label: 'Cerrado ahora', detail: '' });
});
