// Zdjęcie fryzury przy kursorze nad wierszami usług. Zdjęcie leży w płaszczyźnie usług,
// więc pozycję liczymy względem niej; przy ograniczonym ruchu stoi nieruchomo przy wierszu.

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

function bind(section: HTMLElement) {
  if (section.dataset.bound) return;
  section.dataset.bound = '1';
  const float = section.querySelector<HTMLImageElement>('[data-service-float]');
  const plane = float?.parentElement;
  if (!float || !plane) return;

  // Prawa krawędź zdjęcia kończy się przed kolumną czasu pierwszego wiersza.
  const laneX = () => {
    const time = section.querySelector<HTMLElement>('.b-services__time');
    const box = plane.getBoundingClientRect();
    if (!time) return box.width * 0.45;
    return time.getBoundingClientRect().left - box.left - float.offsetWidth - 24;
  };

  section.querySelectorAll<HTMLAnchorElement>('[data-service-image]').forEach((row) => {
    row.addEventListener('pointerenter', () => {
      const src = row.dataset.serviceImage;
      if (src && float.getAttribute('src') !== src) float.src = src;
      section.classList.add('is-hovering');
      if (reduced.matches) {
        const box = plane.getBoundingClientRect();
        const r = row.getBoundingClientRect();
        float.style.setProperty('--fx', `${laneX()}px`);
        float.style.setProperty('--fy', `${r.top - box.top + r.height / 2 - float.offsetHeight / 2}px`);
      }
    });
    row.addEventListener('pointerleave', () => section.classList.remove('is-hovering'));
  });

  plane.addEventListener('pointermove', (event) => {
    if (reduced.matches) return;
    const box = plane.getBoundingClientRect();
    const x = event.clientX - box.left;
    const y = event.clientY - box.top;
    // Zdjęcie trzyma się pustego pasa między nazwą a czasem (nie zasłania treści wiersza),
    // a w pionie i przechyle podąża za kursorem.
    const lane = laneX();
    float.style.setProperty('--fx', `${lane + Math.min(0, (x - lane) * 0.08)}px`);
    float.style.setProperty('--fy', `${y - float.offsetHeight / 2}px`);
    float.style.setProperty('--fr', `${(x / box.width - 0.5) * 8}deg`);
  });
}

function init() {
  document.querySelectorAll<HTMLElement>('[data-blade-services]').forEach(bind);
}

document.addEventListener('astro:page-load', init);
init();

export {};
