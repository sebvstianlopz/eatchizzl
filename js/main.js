// Page wiring: language, business details, navigation, CTAs and the reservation form.
import { CONFIG, mapsUrl } from './config.js';
import { applyLang, getLang, saveLang, t } from './i18n.js';
import { validateReservation, buildReservationMessage, buildWhatsAppUrl } from './reservation.js';
import { groupHours, timeSlots } from './hours.js';
import { createAtlas } from './atlas.js';
import { initReveal } from './reveal.js';
import { initGlazePhotos } from './menu-photo.js';
import { openStatus, statusText, restaurantClock } from './status.js';

let lang = getLang();
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const pad = (n) => String(n).padStart(2, '0');
const isoDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

// ── Business details from config.js ───────────────────────────
function renderDetails() {
  const waLink = buildWhatsAppUrl(CONFIG.whatsapp, t(lang, 'waGreeting'));
  const { line1, city, region } = CONFIG.address;
  $$('[data-wa]').forEach((a) => (a.href = waLink));
  $$('[data-tel]').forEach((a) => (a.href = `tel:${CONFIG.phone}`));
  $$('[data-phone-text]').forEach((el) => (el.textContent = CONFIG.phoneDisplay));
  $$('[data-maps]').forEach((a) => (a.href = mapsUrl()));
  $$('[data-ig]').forEach((a) => (a.href = CONFIG.instagram));
  $$('[data-postmates]').forEach((a) => (a.href = CONFIG.postmates));
  $$('[data-ig-text]').forEach((el) => (el.textContent = CONFIG.instagramHandle));
  $$('[data-address]').forEach((el) => (el.textContent = `${line1}, ${city}, ${region}`));
  $$('[data-year]').forEach((el) => (el.textContent = new Date().getFullYear()));
  renderHours();
  renderStatus();
}

function renderHours() {
  const today = restaurantClock(new Date()).day; // Puerto Rico weekday, like the open-now pill
  const groups = groupHours(CONFIG.hours, lang);
  $$('[data-hours]').forEach((list) => {
    list.replaceChildren(
      ...groups.map(({ days, time, members }) => {
        const li = document.createElement('li');
        const d = document.createElement('span');
        const h = document.createElement('span');
        d.textContent = days;
        h.textContent = time;
        li.append(d, h);
        if (members.includes(today)) {
          li.classList.add('is-today');
          d.dataset.today = `(${t(lang, 'today')})`;
        }
        return li;
      }),
    );
  });
}

// Live "open now" pills (Puerto Rico time), refreshed every minute.
function renderStatus() {
  const status = openStatus(CONFIG.hours);
  const { label, detail } = statusText(status, lang);
  $$('[data-open-status]').forEach((pill) => {
    pill.dataset.state = status.state;
    const dot = document.createElement('span');
    dot.className = 'status-pill__dot';
    dot.setAttribute('aria-hidden', 'true');
    const strong = document.createElement('strong');
    strong.textContent = label;
    const rest = document.createElement('span');
    rest.className = 'status-pill__detail';
    rest.textContent = detail ? `· ${detail}` : '';
    pill.replaceChildren(dot, strong, rest);
  });
}
setInterval(renderStatus, 60_000);

// ── Language toggle ──────────────────────────────────────────
function setLang(next) {
  lang = next;
  applyLang(lang);
  $$('[data-lang-toggle]').forEach((btn) => {
    btn.setAttribute('aria-label', t(lang, 'switchTo'));
    $$('[data-lang]', btn).forEach((s) => s.classList.toggle('is-active', s.dataset.lang === lang));
  });
  renderDetails();
  form?.refresh();
  atlas?.refreshText();
}

document.addEventListener('click', (e) => {
  if (e.target.closest('[data-lang-toggle]')) {
    const next = lang === 'es' ? 'en' : 'es';
    saveLang(next);
    setLang(next);
  }
});

// ── Header & mobile menu ─────────────────────────────────────
const header = document.querySelector('.site-header');
const onScroll = () => header?.classList.toggle('is-scrolled', window.scrollY > 8);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

const sheet = document.getElementById('mobile-nav');
const openBtn = document.querySelector('[data-menu-open]');
function toggleMenu(open) {
  if (!sheet) return;
  sheet.classList.toggle('is-open', open);
  openBtn?.setAttribute('aria-expanded', String(open));
  document.body.style.overflow = open ? 'hidden' : '';
  if (open) sheet.querySelector('[data-menu-close]')?.focus();
  else openBtn?.focus();
}
openBtn?.addEventListener('click', () => toggleMenu(true));
sheet?.querySelector('[data-menu-close]')?.addEventListener('click', () => toggleMenu(false));
// Same-page links (e.g. "Reserve" on the reserve page) should close the sheet.
sheet?.addEventListener('click', (e) => {
  if (e.target.closest('a[href^="#"]')) toggleMenu(false);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && sheet?.classList.contains('is-open')) toggleMenu(false);
});

// ── Floating CTAs: step aside while another reserve button is on screen ──
const bar = document.querySelector('[data-cta-bar]');
const float = document.querySelector('[data-wa-float]');
const inlineCtas = $$('.hero__actions, .cta-band__actions, .form__submit');
if ('IntersectionObserver' in window && inlineCtas.length) {
  const visible = new Set();
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => (en.isIntersecting ? visible.add(en.target) : visible.delete(en.target)));
    const hide = visible.size > 0;
    bar?.classList.toggle('is-hidden', hide);
    float?.classList.toggle('is-hidden', hide);
  });
  inlineCtas.forEach((el) => io.observe(el));
}

// ── Reservation form ─────────────────────────────────────────
const form = initForm(document.getElementById('reservation-form'));

function initForm(el) {
  if (!el) return null;
  const f = {
    name: el.elements.name,
    date: el.elements.date,
    time: el.elements.time,
    guests: el.elements.guests,
    notes: el.elements.notes,
  };
  const status = el.querySelector('[data-form-status]');
  let errors = {};
  let lastUrl = '';

  f.date.min = isoDate(new Date());

  function fillGuests() {
    const current = f.guests.value || '2';
    f.guests.replaceChildren(
      ...Array.from({ length: 20 }, (_, i) => {
        const n = i + 1;
        return new Option(`${n} ${n === 1 ? t(lang, 'guest') : t(lang, 'guestsPlural')}`, String(n));
      }),
    );
    f.guests.value = current;
  }

  function fillTimes() {
    const current = f.time.value;
    if (!f.date.value) {
      f.time.disabled = true;
      return; // keeps the static "Pick a date first" option (translated by data-i18n)
    }
    const today = f.date.value === isoDate(new Date());
    const slots = timeSlots(CONFIG.hours, f.date.value, today ? new Date() : null);
    const fmt = new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : 'es-PR', { hour: 'numeric', minute: '2-digit' });
    const label = (s) => fmt.format(new Date(2000, 0, 1, ...s.split(':').map(Number)));
    const placeholder = new Option(slots.length ? t(lang, 'pickTime') : t(lang, 'noTimes'), '');
    f.time.replaceChildren(placeholder, ...slots.map((s) => new Option(label(s), s)));
    f.time.disabled = slots.length === 0;
    if (slots.includes(current)) f.time.value = current;
  }

  function showErrors() {
    for (const [field, input] of Object.entries(f)) {
      const code = errors[field];
      const msg = document.getElementById(`${input.id}-error`);
      if (code) input.setAttribute('aria-invalid', 'true');
      else input.removeAttribute('aria-invalid');
      if (msg) msg.textContent = code ? t(lang, `error.${code}`) : '';
    }
  }

  function showOpened() {
    status.replaceChildren();
    const p = document.createElement('p');
    p.textContent = `${t(lang, 'opened')} ${t(lang, 'openedFallback')} `;
    const a = document.createElement('a');
    a.className = 'link';
    a.href = lastUrl;
    a.target = '_blank';
    a.rel = 'noopener';
    a.textContent = t(lang, 'openAgain');
    p.append(a);
    status.append(p);
    status.classList.add('is-visible');
  }

  const values = () => Object.fromEntries(Object.entries(f).map(([k, input]) => [k, input.value]));
  const check = () => validateReservation(values(), { hours: CONFIG.hours });

  f.date.addEventListener('change', () => {
    fillTimes();
    if (errors.date || errors.time) {
      errors = check().errors;
      showErrors();
    }
  });
  // Clear a field's error as soon as it is corrected.
  el.addEventListener('input', (e) => {
    const name = e.target.name;
    if (errors[name] && !check().errors[name]) {
      delete errors[name];
      showErrors();
    }
  });

  el.addEventListener('submit', (e) => {
    e.preventDefault();
    ({ errors } = check());
    showErrors();
    if (Object.keys(errors).length) {
      const first = Object.keys(f).find((k) => errors[k]);
      f[first]?.focus();
      return;
    }
    lastUrl = buildWhatsAppUrl(CONFIG.whatsapp, buildReservationMessage(values(), lang));
    window.open(lastUrl, '_blank', 'noopener');
    showOpened();
  });

  fillGuests();
  fillTimes();

  return {
    refresh() {
      fillGuests();
      fillTimes();
      showErrors();
      if (status.classList.contains('is-visible')) showOpened();
    },
  };
}

// ── Mosaic reveal (home page only) ───────────────────────────
const atlasSection = document.querySelector('[data-atlas]');
const atlas = atlasSection ? createAtlas(atlasSection, { text: (key) => t(lang, key) }) : null;

setLang(lang);
atlas?.init();
// Section motion (entrances + scroll-linked). After setLang so text is final before lines are measured.
initReveal();
initGlazePhotos(); // menu page only; no-op elsewhere
