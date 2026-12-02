// ─────────────────────────────────────────────────────────────
//  Chizzl: business details used across the whole site.
//  Edit this file to change the WhatsApp number, phone, hours, etc.
//  Values marked TODO are placeholders. Replace them before launch.
// ─────────────────────────────────────────────────────────────

export const CONFIG = {
  name: 'Chizzl',

  // WhatsApp number in international format: country code + number, digits only.
  // Puerto Rico uses country code 1, so (787) 379-4219 is "17873794219".
  whatsapp: '17873794219', // Set for now; confirm before launch

  // Phone number for "Call us" buttons.
  phone: '+17873794219', // Set for now; confirm before launch (used in tel: links)
  phoneDisplay: '(787) 379-4219', // How the number is shown on the page

  instagram: 'https://www.instagram.com/eatchizzl/', // TODO: confirm handle
  instagramHandle: '@eatchizzl',

  // Delivery: Chizzl's Postmates store page (used by every "Pedir en Postmates" link).
  postmates: 'https://postmates.com/', // TODO: paste Chizzl's Postmates store link

  address: {
    line1: 'Altamira Reserve', // TODO: street address / suite
    city: 'San Juan',
    region: 'PR',
    postalCode: '00920', // TODO: confirm
    country: 'US',
  },

  // Text searched on Google Maps for the "Directions" links.
  mapsQuery: 'Chizzl, Altamira Reserve, San Juan, Puerto Rico',

  // Opening hours by weekday: 0 = Sunday … 6 = Saturday. null = closed.
  // 24-hour "HH:MM". Reservations are accepted until 1 hour before closing.
  hours: {
    0: { open: '12:00', close: '20:00' }, // TODO: confirm hours
    1: null,
    2: { open: '12:00', close: '21:00' },
    3: { open: '12:00', close: '21:00' },
    4: { open: '12:00', close: '21:00' },
    5: { open: '12:00', close: '22:00' },
    6: { open: '12:00', close: '22:00' },
  },
};

export const mapsUrl = (query = CONFIG.mapsQuery) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
