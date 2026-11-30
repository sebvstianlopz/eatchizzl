// Reservation logic: validation, WhatsApp message and link.
// Pure functions with no DOM access, so they can be unit-tested in Node.

const MIN_GUESTS = 1;
const MAX_GUESTS = 20;
// Last seating is this many minutes before closing time.
const LAST_SEATING_MINUTES = 60;

const LOCALES = { es: 'es-PR', en: 'en-US' };

const LABELS = {
  es: {
    intro: 'Hola eatchizzl, quiero reservar una mesa.',
    name: 'Nombre',
    date: 'Fecha',
    time: 'Hora',
    guests: 'Personas',
    notes: 'Notas',
  },
  en: {
    intro: "Hi eatchizzl, I'd like to reserve a table.",
    name: 'Name',
    date: 'Date',
    time: 'Time',
    guests: 'Guests',
    notes: 'Notes',
  },
};

const clean = (value) => String(value ?? '').trim();

const toMinutes = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

/** Parses "YYYY-MM-DD" (+ optional "HH:MM") into a local Date, or null. */
export function parseLocalDate(date, time = '00:00') {
  const d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(clean(date));
  const t = /^(\d{1,2}):(\d{2})$/.exec(clean(time));
  if (!d || !t) return null;
  const result = new Date(+d[1], +d[2] - 1, +d[3], +t[1], +t[2]);
  // Reject impossible dates such as 2026-02-31, which Date would roll over.
  if (result.getMonth() !== +d[2] - 1 || result.getDate() !== +d[3]) return null;
  return result;
}

/**
 * Checks a reservation request.
 * @param {{name, date, time, guests, notes}} data  raw form values
 * @param {{now?: Date, hours: Object<number, {open, close}|null>}} options
 *   hours is keyed by weekday (0 = Sunday); null means closed that day.
 * @returns {{valid: boolean, errors: Object<string, string>}}
 *   error codes: required, pastDate, closedDay, outsideHours, partySize
 */
export function validateReservation(data, { now = new Date(), hours } = {}) {
  const errors = {};

  for (const field of ['name', 'date', 'time', 'guests']) {
    if (!clean(data[field])) errors[field] = 'required';
  }

  if (!errors.guests) {
    const guests = Number(clean(data.guests));
    if (!Number.isInteger(guests) || guests < MIN_GUESTS || guests > MAX_GUESTS) {
      errors.guests = 'partySize';
    }
  }

  if (!errors.date) {
    const day = parseLocalDate(data.date);
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if (!day) {
      errors.date = 'required';
    } else if (day < today) {
      errors.date = 'pastDate';
    } else if (hours && !hours[day.getDay()]) {
      errors.date = 'closedDay';
    } else if (!errors.time) {
      const when = parseLocalDate(data.date, data.time);
      if (!when) {
        errors.time = 'required';
      } else if (when < now) {
        errors.time = 'pastDate';
      } else if (hours) {
        const { open, close } = hours[day.getDay()];
        const minutes = toMinutes(clean(data.time));
        if (minutes < toMinutes(open) || minutes > toMinutes(close) - LAST_SEATING_MINUTES) {
          errors.time = 'outsideHours';
        }
      }
    }
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

/** Formats a date for the given language, e.g. "sábado, 5 de diciembre de 2026". */
export function formatDate(date, lang = 'es') {
  const d = parseLocalDate(date);
  if (!d) return clean(date);
  return new Intl.DateTimeFormat(LOCALES[lang] ?? LOCALES.es, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(d);
}

/** Formats "HH:MM" as a 12-hour time, e.g. "7:30 p. m." / "7:30 PM". */
export function formatTime(time, lang = 'es') {
  const d = parseLocalDate('2000-01-01', time);
  if (!d) return clean(time);
  return new Intl.DateTimeFormat(LOCALES[lang] ?? LOCALES.es, {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(d);
}

/** Builds the pre-filled WhatsApp reservation message. */
export function buildReservationMessage(data, lang = 'es') {
  const l = LABELS[lang] ?? LABELS.es;
  const lines = [
    l.intro,
    '',
    `${l.name}: ${clean(data.name)}`,
    `${l.date}: ${formatDate(data.date, lang)}`,
    `${l.time}: ${formatTime(data.time, lang)}`,
    `${l.guests}: ${clean(data.guests)}`,
  ];
  const notes = clean(data.notes);
  if (notes) lines.push(`${l.notes}: ${notes}`);
  return lines.join('\n');
}

/** Builds a wa.me link. Non-digits are stripped from the number. */
export function buildWhatsAppUrl(number, message) {
  const digits = String(number).replace(/\D/g, '');
  const base = `https://wa.me/${digits}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}
