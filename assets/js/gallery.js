/* Asterinas website · the hero's screenshot gallery (.gallery, see
   components.css). One shot in front, its neighbors beside it. Thumbnails,
   the arrows on the neighbors, arrow keys, a click on a neighbor or a swipe
   brings another to the front. Without this script the first shot stays in
   front, as rendered, and the arrows stay hidden. */
{
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  $$('[data-gallery]').forEach(gal => {
    const slides = $$('.gallery__slide', gal), thumbs = $$('.gallery__thumb', gal);
    const n = slides.length;
    let cur = 0;
    const show = i => {
      cur = (i + n) % n;
      slides.forEach((sl, k) => {
        const d = (k - cur + n) % n;
        sl.dataset.pos = d === 0 ? '0' : d === 1 ? '1' : d === n - 1 ? '-1' : 'x';
        sl.setAttribute('aria-hidden', String(d !== 0));
      });
      thumbs.forEach((t, k) => { t.setAttribute('aria-selected', String(k === cur)); t.tabIndex = k === cur ? 0 : -1; });
    };
    thumbs.forEach((t, k) => t.addEventListener('click', () => show(k)));
    $$('.gallery__arrow', gal).forEach(b => b.addEventListener('click', () => show(cur + Number(b.dataset.step))));
    slides.forEach((sl, k) => sl.addEventListener('click', () => { if (k !== cur) show(k); }));
    $('.gallery__thumbs', gal).addEventListener('keydown', e => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      show(cur + (e.key === 'ArrowRight' ? 1 : -1));
      thumbs[cur].focus();
    });
    const stage = $('.gallery__stage', gal);
    let x0 = null;
    stage.addEventListener('pointerdown', e => { x0 = e.clientX; });
    stage.addEventListener('pointerup', e => {
      if (x0 !== null && Math.abs(e.clientX - x0) > 40) show(cur + (e.clientX < x0 ? 1 : -1));
      x0 = null;
    });
    show(0);
    gal.classList.add('is-ready');
  });
}
