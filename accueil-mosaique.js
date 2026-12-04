/* Mur animé : les affiches et le fond de secours sont servis avec le site. */
(() => {
  'use strict';

  const COLUMNS = 9;
  const ROWS = 5;
  const TOTAL = COLUMNS * ROWS;
  const CROPS = [
    [0,0],[20,0],[40,0],[60,0],[80,0],[100,0],
    [0,48],[25,48],[50,48],[75,48],[100,48],
    [0,100],[20,100],[40,100],[60,100],[80,100],[100,100]
  ];
  const ARCHIVE_PATH = /^assets\/affiches-accueil\/[a-f0-9]{24}\.jpg$/;

  // Le mur ne doit pas changer ou disparaître quand les catalogues
  // dynamiques sont actualisés. L'inventaire archivé est la source de vérité.
  function pickPosters() {
    const archive = window.MA_ART_HOME_POSTERS;
    if (!archive || typeof archive !== 'object') return [];
    return [...new Set(Object.values(archive).filter(path =>
      typeof path === 'string' && ARCHIVE_PATH.test(path)
    ))].slice(0, TOTAL);
  }

  function init() {
    const host = document.querySelector('#title-screen-overlay .suite-wall');
    if (!host || host.querySelector('.mc-wall-plane')) return;

    const posters = (typeof navigator === 'undefined' || navigator.onLine !== false)
      ? pickPosters() : [];
    const plane = document.createElement('div');
    plane.className = 'mc-wall-plane';
    plane.setAttribute('aria-hidden', 'true');
    const fragment = document.createDocumentFragment();
    const observer = typeof IntersectionObserver === 'function'
      ? new IntersectionObserver(entries => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            const img = entry.target;
            img.src = img.dataset.poster;
            observer.unobserve(img);
          }
        })
      : null;

    for (let columnIndex = 0; columnIndex < COLUMNS; columnIndex++) {
      const column = document.createElement('div');
      column.className = 'mc-wall-column';
      column.style.setProperty('--col-offset', ((columnIndex % 4) - 1.5) * 31 + 'px');
      column.style.setProperty('--col-phase', -(columnIndex * 7 % 36) + 's');

      for (let row = 0; row < ROWS; row++) {
        const card = document.createElement('div');
        const index = (columnIndex * 13 + row * 7 + columnIndex * row * 3) % CROPS.length;
        const [x, y] = CROPS[index];
        card.className = 'mc-wall-card mc-wall-poster';
        card.style.setProperty('--crop-x', x + '%');
        card.style.setProperty('--crop-y', y + '%');
        card.dataset.crop = String(index);

        const path = posters[columnIndex * ROWS + row];
        if (path) {
          const img = document.createElement('img');
          img.className = 'mc-wall-art';
          img.alt = '';
          img.width = 342;
          img.height = 513;
          img.loading = 'lazy';
          img.decoding = 'async';
          img.fetchPriority = 'low';
          img.addEventListener('load', () => card.classList.add('mc-wall-loaded'), { once:true });
          img.addEventListener('error', () => img.remove(), { once:true });
          if (observer) {
            img.dataset.poster = path;
            observer.observe(img);
          } else {
            img.src = path;
          }
          card.appendChild(img);
        }
        column.appendChild(card);
      }
      fragment.appendChild(column);
    }
    plane.appendChild(fragment);
    host.insertBefore(plane, host.firstChild);
    host.classList.add('mc-wall-with-cards', 'mc-wall-local-posters');
    const syncVisibility = () => { plane.dataset.paused = String(document.hidden === true); };
    syncVisibility();
    document.addEventListener?.('visibilitychange', syncVisibility);
  }

  if (document.readyState === 'loading')
    document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
