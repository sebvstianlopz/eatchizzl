import { test } from 'node:test';
import assert from 'node:assert/strict';
import { groupHours, timeSlots } from '../js/hours.js';

const HOURS = {
  0: { open: '12:00', close: '20:00' },
  1: null,
  2: { open: '12:00', close: '21:00' },
  3: { open: '12:00', close: '21:00' },
  4: { open: '12:00', close: '21:00' },
  5: { open: '12:00', close: '22:00' },
  6: { open: '12:00', close: '22:00' },
};

test('groups consecutive days with the same hours, Monday first (Spanish)', () => {
  assert.deepEqual(groupHours(HOURS, 'es').map(({ days, time }) => ({ days, time })), [
    { days: 'Lunes', time: 'Cerrado' },
    { days: 'Martes a jueves', time: '12:00 p. m. – 9:00 p. m.' },
    { days: 'Viernes y sábado', time: '12:00 p. m. – 10:00 p. m.' },
    { days: 'Domingo', time: '12:00 p. m. – 8:00 p. m.' },
  ]);
});

test('each group lists its weekday numbers so "today" can be highlighted', () => {
  assert.deepEqual(groupHours(HOURS, 'es').map((g) => g.members), [[1], [2, 3, 4], [5, 6], [0]]);
});

test('groups hours in English', () => {
  assert.deepEqual(groupHours(HOURS, 'en').map(({ days, time }) => ({ days, time })), [
    { days: 'Monday', time: 'Closed' },
    { days: 'Tuesday to Thursday', time: '12:00 PM – 9:00 PM' },
    { days: 'Friday and Saturday', time: '12:00 PM – 10:00 PM' },
    { days: 'Sunday', time: '12:00 PM – 8:00 PM' },
  ]);
});

test('time slots run every 30 minutes until one hour before closing', () => {
  const slots = timeSlots(HOURS, '2026-12-06'); // Sunday, 12:00–20:00
  assert.equal(slots[0], '12:00');
  assert.equal(slots[1], '12:30');
  assert.equal(slots.at(-1), '19:00');
  assert.equal(slots.length, 15);
});

test('no time slots on a closed day or an invalid date', () => {
  assert.deepEqual(timeSlots(HOURS, '2026-12-07'), []); // Monday
  assert.deepEqual(timeSlots(HOURS, ''), []);
});

test('today only offers slots that have not passed', () => {
  const now = new Date(2026, 11, 6, 15, 10); // Sunday 3:10 p.m.
  const slots = timeSlots(HOURS, '2026-12-06', now);
  assert.equal(slots[0], '15:30');
});
