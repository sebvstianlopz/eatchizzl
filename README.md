# Chizzl — website

Website for **Chizzl**, Korean fried chicken in Altamira Reserve, San Juan, Puerto Rico.
Its job is to make visitors want the chicken and then **reserve on WhatsApp** or **call**.

Plain HTML, CSS and JavaScript with no framework and no build step. It's bilingual: Spanish by default, with an ES/EN toggle.

## Pages

| File | Page |
|---|---|
| `index.html` | Home: hero, the three signature glazes, how it's made, hours and location |
| `menu.html` | Menu: chicken, glazes, sides, drinks |
| `nosotros.html` | Our story and the double-fry process |
| `reservar.html` | Reservation form (opens WhatsApp with the message ready) plus directions and hours |

## Before launch: things to replace

Search the project for `TODO`.

1. **`js/config.js`**: WhatsApp number, phone, **Postmates store link**, address, postal code, Instagram and opening hours.
   The links, hours lists, the live "Abierto ahora / Cerrado" pill and reservation time slots on every page come from this file.
   The open/closed pill always uses Puerto Rico time, whatever the visitor's own clock says.
2. **The same details in static HTML**: each page has fallback `href`s (`wa.me/…`, `tel:…`, Postmates) and a
   `<script type="application/ld+json">` block (address, phone, hours) for Google. Update them to match `config.js`;
   `npm test` fails if a page's WhatsApp, phone or Postmates link doesn't match.
3. **Prices and menu items** in `menu.html` are placeholders. Edit the Spanish text in the HTML and
   the English text in `js/i18n.js` (same key).
4. **Photos**: see below.

## Photos

`assets/images/` holds the current photos: three from the restaurant (the top-down spread,
the shared table and the bingsu/dining room) and three temporary photos (yangnyeom wings,
glazed chicken over rice, crispy chicken). Replace any of them with a better photo under the
same name, in two widths (WebP). Higher-resolution originals (1400px wide or more) will look sharper.

**Art direction:** moody and cinematic. Dark backgrounds (charcoal, deep red), warm side light,
visible steam and glossy glaze, a touch of red light. Avoid bright white or busy backgrounds.

| Name | Shape | Used for |
|---|---|---|
| `atlas-1`, `atlas-2`, `atlas-3` | 3:2 landscape, dish away from the edges | Home scroll reveal: each is cropped several ways into the 10-tile mosaic and the 4 corner photos |
| `hero-chicken` | square or 4:5, dish centered | Home hero (shown as a circle on the red sun) |
| `flavor-soy-garlic`, `flavor-yangnyeom`, `flavor-honey-butter` | square | Glaze photos (shown as circles) |
| `chimaek` | 4:5 portrait | Menu: chicken with beer |
| `sides` | 4:3 | Menu: sides |
| `interior` | 4:3 | Home and story: dining room |
| `double-fry` | 4:3 | Story: frying |

Each needs `<name>-lg.webp` (1400 px wide) and `<name>-sm.webp` (700 px wide). With Python and Pillow:

```bash
python3 -c "from PIL import Image; im=Image.open('photo.jpg'); [im.resize((w, round(im.height*w/im.width))).save(f'assets/images/hero-chicken-{s}.webp', quality=80) for s,w in (('lg',1400),('sm',700))]"
```

## Scroll reveal (home page)

The crimson section after the hero ("Pollo frito coreano. / Crujiente. Jugoso.") is a scroll-driven
mosaic reveal. Code: `js/atlas-math.js` (timing math, unit-tested), `js/atlas.js` (controller) and
`css/atlas.css`.

- **Desktop (64rem / 1024px and wider):** the section pins for one screen while you scroll
  (a 376.25vh runway). The corner photos fly out, the headline fades, the two words split apart and
  the mosaic opens from the center. Scrolling back up reverses it, and the page continues normally after.
- **Phones and tablets:** a single-screen composition. "Ver la revelación" plays the same reveal and
  then becomes "Repetir".
- **Reduced motion** (system setting): the finished mosaic is shown with no animation.
- **Controls** under the artwork: Skip animation, Pause/Play, Replay.
- Motion is smoothed with exponential smoothing (rate 10/s). It is close to, but not identical to,
  the spring easing of the design it is based on.

## Translations

Spanish is written directly in the HTML. Any element with `data-i18n="key"` (text) or
`data-i18n-attr="alt:key"` (attributes) gets its English text from `EN` in `js/i18n.js`.
Text written by JavaScript (form errors, messages) is in `STRINGS` in the same file.
`npm test` fails if a page uses a key that has no English text.

## Shared header and footer

Every page repeats the same header, mobile menu, footer and floating buttons, so each page works
and is crawlable on its own. If you change one, change it in all four files.

## Run it locally

```bash
npm start
```

Then open http://localhost:8080. Pages need to be served over HTTP (not opened as files) because the scripts are ES modules.

## Tests

```bash
npm test
```

Covers reservation validation (closed days, opening hours, past dates, party size), the Spanish and
English WhatsApp messages, `wa.me` link encoding, opening-hours formatting, reservation time slots,
and translation coverage. Requires Node 20 or newer.
