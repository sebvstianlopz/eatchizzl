// Bilingual support. Spanish is written directly in the HTML; English lives here.
// Elements opt in with:
//   data-i18n="key"                     → replaces the text
//   data-i18n-attr="attr:key, attr:key" → replaces attributes (alt, aria-label, content…)

export const LANGS = ['es', 'en'];
export const DEFAULT_LANG = 'es';
const STORAGE_KEY = 'eatchizzl-lang';

/** English text for every data-i18n key used in the HTML pages. */
export const EN = {
  // Meta
  'meta.home.title': 'Chizzl | Korean fried chicken in Altamira, San Juan',
  'meta.home.desc': 'Korean fried chicken, double-fried and glazed to order. New in Altamira Reserve, San Juan, Puerto Rico. Reserve your table on WhatsApp.',
  'meta.menu.title': 'Chizzl | Korean fried chicken menu',
  'meta.menu.desc': 'Wings, boneless thigh and whole chicken, double-fried with soy garlic, yangnyeom and honey butter glazes. Altamira Reserve, San Juan.',
  'meta.story.title': 'Chizzl | Our story',
  'meta.story.desc': 'Seoul-style fried chicken in Altamira Reserve, San Juan. Marinated for 24 hours, fried twice and glazed to order.',
  'meta.reserve.title': 'Chizzl | Reserve your table on WhatsApp',
  'meta.reserve.desc': 'Reserve a table at Chizzl, Altamira Reserve, San Juan. Pick a day and time and we confirm on WhatsApp.',

  // Accessibility
  'a11y.skip': 'Skip to content',
  'a11y.home': 'Chizzl, home',
  'a11y.nav': 'Main',
  'a11y.openMenu': 'Open menu',
  'a11y.closeMenu': 'Close menu',

  // Navigation & calls to action
  'nav.home': 'Home',
  'nav.menu': 'Menu',
  'nav.story': 'Our story',
  'nav.visit': 'Visit us',
  'cta.reserve': 'Reserve a table',
  'cta.reserveShort': 'Reserve',
  'cta.whatsapp': 'Reserve on WhatsApp',
  'cta.call': 'Call',
  'cta.directions': 'Get directions',
  'cta.postmates': 'Order on Postmates',
  'home.order': 'Rather eat at home?',
  'menu.order': 'Order delivery on Postmates',

  // Home
  'home.badge': 'New in Altamira Reserve',
  'home.title': 'Korean fried chicken, fried twice.',
  'home.lede': 'Crisp outside, juicy inside and glazed to order. Come taste it in San Juan.',
  'home.note': 'We confirm your table on WhatsApp.',
  'home.flavors.title': 'Three glazes, the same crunch.',
  'home.flavors.intro': 'Every order is fried twice and glazed right before it reaches your table, so it stays crisp.',
  'home.flavors.more': 'See the full menu',
  'home.exp.title': 'For every craving.',
  'home.exp.chimaek': 'Fried chicken and a cold beer, the Seoul way. Bring your friends.',
  'home.exp.bingsu': 'Shaved ice with strawberry, mango or cookies. The sweet finish.',
  'home.exp.delivery.t': 'Delivery',
  'home.exp.delivery': 'Rather eat at home? Get it delivered with Postmates.',
  'home.craft.label': 'How we make it',
  'home.craft.1': 'Marinated for 24 hours.',
  'home.craft.2': 'Fried twice.',
  'home.craft.3': 'Glazed to order.',
  'home.craft.more': 'How we make it',

  // Flavors & heat
  'flavor.soy.name': 'Soy garlic',
  'flavor.soy.desc': 'Soy sauce, toasted garlic and a touch of ginger. Salty, sweet and fragrant.',
  'flavor.yangnyeom.desc': "Gochujang, honey and garlic. Seoul's classic: sweet, sticky and gently spicy.",
  'flavor.honey.name': 'Honey butter',
  'flavor.honey.desc': 'Browned butter and honey. Sweet, mellow and a favorite with kids.',
  'heat.0': 'Not spicy',
  'heat.2': 'Medium heat',
  'heat.3': 'Very spicy',

  // Visit
  'visit.title': 'See you in Altamira.',
  'visit.hours': 'Hours',

  // Closing band
  'band.title': 'Your table is waiting.',
  'band.text': "Message us on WhatsApp with the day, the time and how many of you are coming. We'll confirm right away.",

  // Footer
  'footer.tagline': 'Korean fried chicken in Altamira Reserve, San Juan.',
  'footer.visit': 'Address',
  'footer.hours': 'Hours',
  'footer.contact': 'Contact',
  'footer.made': 'Made in San Juan, Puerto Rico',

  // Menu
  'menu.title': 'The menu',
  'menu.intro': 'A short menu, so we can do each thing well. All our chicken is fried twice and glazed to order.',
  'menu.chicken.title': 'Fried chicken',
  'menu.chicken.note': 'Pick a cut and size, then your glaze. Half-and-half is welcome.',
  'menu.item.wings': 'Wings',
  'menu.item.wings.desc': '8 or 12 pieces.',
  'menu.item.boneless': 'Boneless thigh',
  'menu.item.boneless.desc': 'Juicy thigh pieces. Half or full order.',
  'menu.item.whole': 'Whole chicken',
  'menu.item.whole.desc': 'A whole chicken in bone-in pieces. Serves 2 or 3.',
  'menu.glazes.title': 'Glazes',
  'menu.glaze.original': 'Original',
  'menu.glaze.original.desc': 'No glaze, just the crunch. With garlic salt.',
  'menu.glaze.soy.desc': 'Soy, toasted garlic and ginger.',
  'menu.glaze.yangnyeom.desc': 'Gochujang, honey and peanuts.',
  'menu.glaze.honey.desc': 'Browned butter and honey.',
  'menu.glaze.fire': 'Gochu fire',
  'menu.glaze.fire.desc': 'Gochugaru and chili. For people who want real heat.',
  'menu.more.label': 'Sides and drinks',
  'menu.sides.title': 'Sides',
  'menu.item.mu': 'Pickled radish',
  'menu.item.mu.desc': "Sweet-and-sour radish cubes. Fried chicken's classic partner.",
  'menu.item.fries': 'Seasoned fries',
  'menu.item.fries.desc': 'With garlic salt and nori.',
  'menu.item.tteok.desc': 'Rice cakes in gochujang sauce.',
  'menu.item.slaw': 'Cabbage salad',
  'menu.item.slaw.desc': 'Fresh cabbage with sesame dressing.',
  'menu.item.rice': 'Steamed rice',
  'menu.drinks.title': 'Drinks',
  'menu.drinks.note': "In Korea, fried chicken comes with a cold beer. It's called chimaek.",
  'menu.item.beer': 'Cold beer',
  'menu.item.beer.desc': 'Local or Korean.',
  'menu.item.soju.desc': 'Bottle. Original or fruit.',
  'menu.item.soda': 'Korean sodas',
  'menu.item.soda.desc': 'Melon, peach or grape.',
  'menu.item.tea': 'Iced barley tea',
  'menu.fine': 'Prices in US dollars and subject to change. If you have an allergy, tell us when you reserve or order.',

  // Story
  'story.title': 'Seoul-style fried chicken, in San Juan.',
  'story.p1': 'Chizzl started with a craving: the fried chicken you eat in Seoul, crisp, glazed and served with a cold beer.',
  'story.p2': 'We opened in Altamira Reserve with a short menu and one obsession: every piece should reach your table as crisp as it leaves the fryer.',
  'story.p3': 'Come for a slow dinner, celebrate with friends, pick up your order or get it delivered with Postmates.',
  'story.title2': 'From craving to your table.',
  'story.p4': 'We do it the Korean way: a 24-hour marinade, a double fry and a glaze added right before serving. No shortcuts.',
  'story.process.title': 'How we make it',
  'story.step1.t': 'We marinate',
  'story.step1.d': 'The chicken rests for 24 hours in garlic, ginger and spices.',
  'story.step2.t': 'First fry',
  'story.step2.d': 'At a medium heat, to cook it through and keep it juicy.',
  'story.step3.t': 'Rest',
  'story.step3.d': 'A few minutes out of the oil so the moisture escapes.',
  'story.step4.t': 'Second fry',
  'story.step4.d': 'Hotter and shorter. This is where the thin, crackly crust comes from.',
  'story.step5.t': 'Glaze',
  'story.step5.d': 'We glaze it right before serving, so it keeps its crunch.',

  // Reserve
  'reserve.title': 'Reserve your table',
  'reserve.intro': "Fill in the details and WhatsApp opens with your message ready. Just send it and we'll confirm.",
  'reserve.aside': 'Directions and hours',
  'reserve.walkin': "Walk-ins are welcome too. If there's a table, it's yours.",
  'form.name': 'Name',
  'form.date': 'Date',
  'form.time': 'Time',
  'form.timeFirst': 'Pick a date first',
  'form.guests': 'Guests',
  'form.notes': 'Notes',
  'form.optional': '(optional)',
  'form.notesPh': 'Birthday, allergies, high chair…',
  'form.submit': 'Continue on WhatsApp',
  'form.callHint': 'Prefer to call?',

  // Mosaic reveal
  'atlas.headline': 'Korean fried chicken.',
  'atlas.word1': 'Crisp.',
  'atlas.word2': 'Juicy.',
  'atlas.skip': 'Skip animation',
  'atlas.replay': 'Replay',

  // Image descriptions
  'img.hero': 'Korean fried chicken wings glazed in gochujang, with sesame, scallions and lime',
  'img.soy': 'Korean fried chicken with a soy garlic glaze and sesame',
  'img.yangnyeom': 'Korean chicken with a red gochujang glaze, sesame and scallions, over rice',
  'img.honey': 'Golden, crispy Korean fried chicken',
  'img.interior': 'The Chizzl dining room with its neon sign and bingsu on the table',
  'img.chimaek': 'Fried chicken, fries, tteokbokki and beers to share',
  'img.sides': 'Fries, pickled radish and seven dipping sauces',
  'img.bingsu': 'Strawberry, mango, almond and cookie bingsu in the dining room',
  'img.fry': 'Korean fried chicken with the crackly crust of the double fry',
};

/** Text that JavaScript writes into the page, in both languages. */
export const STRINGS = {
  es: {
    switchTo: 'Switch to English',
    waGreeting: 'Hola Chizzl, quiero reservar una mesa.',
    today: 'hoy',
    pickTime: 'Elige una hora',
    noTimes: 'Cerrado ese día',
    guest: 'persona',
    guestsPlural: 'personas',
    'error.required': 'Completa este campo.',
    'error.pastDate': 'Esa fecha u hora ya pasó. Elige otra.',
    'error.closedDay': 'Ese día estamos cerrados. Elige otro día.',
    'error.outsideHours': 'Elige una hora dentro de nuestro horario.',
    'error.partySize': 'Elige entre 1 y 20 personas.',
    opened: 'Abrimos WhatsApp con tu mensaje. Envíalo y te confirmamos la mesa.',
    openedFallback: '¿No se abrió?',
    openAgain: 'Abrir WhatsApp',
    'atlas.preview': 'Ver la revelación',
    'atlas.replay': 'Repetir',
    'atlas.pause': 'Pausar',
    'atlas.play': 'Reanudar',
    'atlas.alt1': 'Pollo frito coreano con papas, rábano encurtido, pepino y siete salsas',
    'atlas.alt2': 'Una mesa con pollo frito, papas, tteokbokki y cervezas',
    'atlas.alt3': 'Bingsu de fresa, mango, almendra y galleta en el comedor',
  },
  en: {
    switchTo: 'Cambiar a español',
    waGreeting: "Hi Chizzl, I'd like to reserve a table.",
    today: 'today',
    pickTime: 'Pick a time',
    noTimes: 'Closed that day',
    guest: 'guest',
    guestsPlural: 'guests',
    'error.required': 'Fill in this field.',
    'error.pastDate': 'That date or time has passed. Pick another.',
    'error.closedDay': "We're closed that day. Pick another day.",
    'error.outsideHours': 'Pick a time within our opening hours.',
    'error.partySize': 'Pick between 1 and 20 guests.',
    opened: "We opened WhatsApp with your message. Send it and we'll confirm your table.",
    openedFallback: "Didn't open?",
    openAgain: 'Open WhatsApp',
    'atlas.preview': 'Preview the reveal',
    'atlas.replay': 'Replay',
    'atlas.pause': 'Pause',
    'atlas.play': 'Play',
    'atlas.alt1': 'Korean fried chicken with fries, pickled radish, cucumber and seven sauces',
    'atlas.alt2': 'A table with fried chicken, fries, tteokbokki and beers',
    'atlas.alt3': 'Strawberry, mango, almond and cookie bingsu in the dining room',
  },
};

export const t = (lang, key) => STRINGS[lang]?.[key] ?? STRINGS[DEFAULT_LANG][key] ?? key;

/** Language from ?lang=, then the saved choice, then Spanish. */
export function getLang() {
  try {
    const fromUrl = new URLSearchParams(location.search).get('lang');
    if (LANGS.includes(fromUrl)) return fromUrl;
    const saved = localStorage.getItem(STORAGE_KEY);
    if (LANGS.includes(saved)) return saved;
  } catch { /* storage unavailable */ }
  return DEFAULT_LANG;
}

export function saveLang(lang) {
  try { localStorage.setItem(STORAGE_KEY, lang); } catch { /* storage unavailable */ }
}

const parseAttrs = (spec) =>
  spec.split(',').map((pair) => pair.trim().split(':')).filter(([a, k]) => a && k);

/** Applies a language to the document. Spanish originals are kept in data-es* attributes. */
export function applyLang(lang, root = document) {
  root.documentElement.lang = lang === 'en' ? 'en' : 'es';

  root.querySelectorAll('[data-i18n]').forEach((el) => {
    if (el.dataset.es === undefined) el.dataset.es = el.textContent;
    el.textContent = lang === 'en' ? EN[el.dataset.i18n] ?? el.dataset.es : el.dataset.es;
  });

  root.querySelectorAll('[data-i18n-attr]').forEach((el) => {
    for (const [attr, key] of parseAttrs(el.dataset.i18nAttr)) {
      const store = `es${attr.replace(/(^|-)(\w)/g, (_, __, c) => c.toUpperCase())}`;
      if (el.dataset[store] === undefined) el.dataset[store] = el.getAttribute(attr) ?? '';
      el.setAttribute(attr, lang === 'en' ? EN[key] ?? el.dataset[store] : el.dataset[store]);
    }
  });
}
