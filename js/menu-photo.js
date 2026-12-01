// Menu: hovering a glaze tile crossfades the sticky photo to that glaze (desktop pointers only).
// Two overlay layers alternate so moving between tiles crossfades instead of popping.
const QUERY = '(hover: hover) and (pointer: fine) and (min-width: 900px)';

export function initGlazePhotos(root = document) {
  const list = root.querySelector('[data-glaze-photos]');
  const layers = [...root.querySelectorAll('[data-swap]')];
  if (!list || layers.length < 2) return null;
  const mq = matchMedia(QUERY);
  let front = 0;
  let current = '';
  let preloaded = false;

  function preload() {
    if (preloaded) return;
    preloaded = true;
    list.querySelectorAll('[data-photo]').forEach((tile) => { new Image().src = tile.dataset.photo; });
  }

  function show(src) {
    if (src === current) return;
    current = src;
    const next = layers[1 - front];
    next.src = src;
    const reveal = () => {
      next.classList.add('is-on');
      layers[front].classList.remove('is-on');
      front = 1 - front;
    };
    if (next.complete && next.naturalWidth) reveal();
    else next.addEventListener('load', reveal, { once: true });
  }

  function hide() {
    current = '';
    layers.forEach((l) => l.classList.remove('is-on'));
  }

  const onEnter = (e) => {
    if (!mq.matches) return;
    preload();
    const tile = e.target.closest('[data-photo]');
    if (tile) show(tile.dataset.photo);
  };
  list.addEventListener('pointerover', onEnter);
  list.addEventListener('pointerleave', hide);

  return {
    destroy() {
      list.removeEventListener('pointerover', onEnter);
      list.removeEventListener('pointerleave', hide);
      hide();
    },
  };
}
