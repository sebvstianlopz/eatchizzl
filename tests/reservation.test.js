import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  validateReservation,
  buildReservationMessage,
  buildWhatsAppUrl,
} from '../js/reservation.js';

// Hours used by these tests: closed Monday (1), noon–9 p.m. other days.
const HOURS = {
  0: { open: '12:00', close: '21:00' },
  1: null,
  2: { open: '12:00', close: '21:00' },
  3: { open: '12:00', close: '21:00' },
  4: { open: '12:00', close: '21:00' },
  5: { open: '12:00', close: '22:00' },
  6: { open: '12:00', close: '22:00' },
};

// Wednesday 2 December 2026, 10:00 local time.
const NOW = new Date(2026, 11, 2, 10, 0);

const valid = {
  name: 'Ana Rivera',
  date: '2026-12-05', // Saturday
  time: '19:30',
  guests: '4',
  notes: 'Mesa cerca de la ventana',
};

const check = (data) => validateReservation(data, { now: NOW, hours: HOURS });

test('accepts a complete reservation inside opening hours', () => {
  const result = check(valid);
  assert.equal(result.valid, true);
  assert.deepEqual(result.errors, {});
});

test('requires name, date, time and party size', () => {
  const result = check({ name: '  ', date: '', time: '', guests: '' });
  assert.equal(result.valid, false);
  assert.deepEqual(result.errors, {
    name: 'required',
    date: 'required',
    time: 'required',
    guests: 'required',
  });
});

test('notes are optional', () => {
  assert.equal(check({ ...valid, notes: '' }).valid, true);
});

test('rejects a date in the past', () => {
  assert.equal(check({ ...valid, date: '2026-12-01' }).errors.date, 'pastDate');
});

test('rejects a time that has already passed today', () => {
  const result = validateReservation(
    { ...valid, date: '2026-12-02', time: '12:30' },
    { now: new Date(2026, 11, 2, 13, 0), hours: HOURS },
  );
  assert.equal(result.errors.time, 'pastDate');
});

test('rejects a day the restaurant is closed', () => {
  assert.equal(check({ ...valid, date: '2026-12-07' }).errors.date, 'closedDay'); // Monday
});

test('rejects times before opening or within the last hour before closing', () => {
  assert.equal(check({ ...valid, time: '11:30' }).errors.time, 'outsideHours');
  assert.equal(check({ ...valid, time: '21:30' }).errors.time, 'outsideHours'); // Saturday closes 22:00
  assert.equal(check({ ...valid, time: '21:00' }).valid, true);
});

test('party size must be a whole number from 1 to 20', () => {
  assert.equal(check({ ...valid, guests: '0' }).errors.guests, 'partySize');
  assert.equal(check({ ...valid, guests: '21' }).errors.guests, 'partySize');
  assert.equal(check({ ...valid, guests: '2.5' }).errors.guests, 'partySize');
  assert.equal(check({ ...valid, guests: '20' }).valid, true);
});

test('builds the Spanish WhatsApp message', () => {
  const msg = buildReservationMessage(valid, 'es');
  assert.match(msg, /^Hola eatchizzl, quiero reservar una mesa\./);
  assert.match(msg, /Nombre: Ana Rivera/);
  assert.match(msg, /Fecha: sábado, 5 de diciembre de 2026/);
  assert.match(msg, /Hora: 7:30/);
  assert.match(msg, /Personas: 4/);
  assert.match(msg, /Notas: Mesa cerca de la ventana/);
});

test('builds the English WhatsApp message', () => {
  const msg = buildReservationMessage(valid, 'en');
  assert.match(msg, /^Hi eatchizzl, I'd like to reserve a table\./);
  assert.match(msg, /Name: Ana Rivera/);
  assert.match(msg, /Date: Saturday, December 5, 2026/);
  assert.match(msg, /Time: 7:30\sPM/);
  assert.match(msg, /Guests: 4/);
});

test('leaves the notes line out when there are no notes', () => {
  const msg = buildReservationMessage({ ...valid, notes: '   ' }, 'en');
  assert.doesNotMatch(msg, /Notes:/);
});

test('trims whitespace in the name', () => {
  assert.match(buildReservationMessage({ ...valid, name: '  Ana  ' }, 'es'), /Nombre: Ana\n/);
});

test('WhatsApp URL keeps only digits in the number and encodes the text', () => {
  const url = buildWhatsAppUrl('+1 (787) 555-0123', 'Hola & ¿mesa?\nSí');
  assert.equal(url, 'https://wa.me/17875550123?text=Hola%20%26%20%C2%BFmesa%3F%0AS%C3%AD');
});

test('WhatsApp URL without a message has no text parameter', () => {
  assert.equal(buildWhatsAppUrl('17875550123'), 'https://wa.me/17875550123');
});
