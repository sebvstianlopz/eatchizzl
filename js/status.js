// Live "open now" status, always in Puerto Rico time so visitors anywhere see the real state.
import { formatTime } from './reservation.js';
import { DAY_NAMES } from './hours.js';

export const TIME_ZONE = 'America/Puerto_Rico';
const CLOSING_SOON_MINUTES = 60;
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const toMinutes = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

/** Weekday (0 = Sunday) and minutes since midnight in Puerto Rico for an instant. */
export function restaurantClock(now) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', { timeZone: TIME_ZONE, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(now)
      .map((p) => [p.type, p.value]),
  );
  return { day: WEEKDAYS.indexOf(parts.weekday), minutes: Number(parts.hour) * 60 + Number(parts.minute) };
}

/**
 * @returns {{state: 'open'|'closing-soon', time: string}
 *         | {state: 'closed', time?: string, day?: 'today'|'tomorrow'|number}}
 *   time = closing time (open) or next opening time (closed); day = when it next opens.
 */
export function openStatus(hours, now = new Date()) {
  const { day, minutes } = restaurantClock(now);
  const today = hours[day];
  if (today) {
    const open = toMinutes(today.open);
    const close = toMinutes(today.close);
    if (minutes >= open && minutes < close) {
      return { state: close - minutes <= CLOSING_SOON_MINUTES ? 'closing-soon' : 'open', time: today.close };
    }
    if (minutes < open) return { state: 'closed', time: today.open, day: 'today' };
  }
  for (let ahead = 1; ahead <= 7; ahead++) {
    const d = (day + ahead) % 7;
    if (hours[d]) return { state: 'closed', time: hours[d].open, day: ahead === 1 ? 'tomorrow' : d };
  }
  return { state: 'closed' };
}

const TEXT = {
  es: { open: 'Abierto ahora', soon: 'Cierra pronto', closed: 'Cerrado ahora', closes: 'cierra a las', at: 'a las', opens: 'abre', today: 'hoy', tomorrow: 'mañana', on: 'el' },
  en: { open: 'Open now', soon: 'Closing soon', closed: 'Closed now', closes: 'closes at', at: 'at', opens: 'opens', today: 'today', tomorrow: 'tomorrow', on: '' },
};

/** Human text for a status: { label, detail }. */
export function statusText(status, lang = 'es') {
  const t = TEXT[lang] ?? TEXT.es;
  const time = status.time ? formatTime(status.time, lang) : '';
  if (status.state === 'open') return { label: t.open, detail: `${t.closes} ${time}` };
  if (status.state === 'closing-soon') return { label: t.soon, detail: `${t.at} ${time}` };
  if (!status.time) return { label: t.closed, detail: '' };
  const when = typeof status.day === 'number'
    ? [t.on, lang === 'en' ? DAY_NAMES.en[status.day] : DAY_NAMES.es[status.day].toLowerCase()].filter(Boolean).join(' ')
    : t[status.day];
  return { label: t.closed, detail: `${t.opens} ${when} ${t.at} ${time}` };
}
