// Opening-hours helpers: readable hour ranges and reservation time slots.
import { formatTime, parseLocalDate } from './reservation.js';

const SLOT_MINUTES = 30;
const LAST_SEATING_MINUTES = 60;

export const DAY_NAMES = {
  es: ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'],
  en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
};
const WORDS = {
  es: { to: 'a', and: 'y', closed: 'Cerrado' },
  en: { to: 'to', and: 'and', closed: 'Closed' },
};
// Display order: Monday → Sunday.
const WEEK = [1, 2, 3, 4, 5, 6, 0];

const pad = (n) => String(n).padStart(2, '0');
const toMinutes = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};
const fromMinutes = (min) => `${pad(Math.floor(min / 60))}:${pad(min % 60)}`;
const key = (h) => (h ? `${h.open}-${h.close}` : 'closed');

/** Groups consecutive days with the same hours: [{ days, time, members }], members = weekday numbers. */
export function groupHours(hours, lang = 'es') {
  const names = DAY_NAMES[lang] ?? DAY_NAMES.es;
  const w = WORDS[lang] ?? WORDS.es;
  const groups = [];
  for (const day of WEEK) {
    const last = groups.at(-1);
    if (last && key(hours[last.days.at(-1)]) === key(hours[day])) last.days.push(day);
    else groups.push({ days: [day] });
  }
  return groups.map(({ days }) => {
    const first = names[days[0]];
    // Spanish writes weekday names in lowercase mid-sentence; English capitalizes them.
    const end = lang === 'en' ? names[days.at(-1)] : names[days.at(-1)].toLowerCase();
    const label =
      days.length === 1 ? first : days.length === 2 ? `${first} ${w.and} ${end}` : `${first} ${w.to} ${end}`;
    const h = hours[days[0]];
    const time = h ? `${formatTime(h.open, lang)} – ${formatTime(h.close, lang)}` : w.closed;
    return { days: label, time, members: days };
  });
}

/** Reservation times ("HH:MM") for a date: every 30 min, last one an hour before closing. */
export function timeSlots(hours, date, now = null) {
  const day = parseLocalDate(date);
  if (!day) return [];
  const h = hours[day.getDay()];
  if (!h) return [];
  const slots = [];
  for (let m = toMinutes(h.open); m <= toMinutes(h.close) - LAST_SEATING_MINUTES; m += SLOT_MINUTES) {
    const slot = fromMinutes(m);
    if (now && parseLocalDate(date, slot) <= now) continue;
    slots.push(slot);
  }
  return slots;
}
