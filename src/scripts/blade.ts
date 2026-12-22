// Zachowania strony Blade wspólne dla wszystkich podstron: tło paska po przewinięciu
// i chowanie dolnego przycisku rezerwacji nad sekcją rezerwacji i stopką.

const SOLID_AFTER = 24;

function syncBar() {
  const bar = document.querySelector<HTMLElement>('[data-blade-bar]');
  bar?.classList.toggle('is-solid', window.scrollY > SOLID_AFTER);
}

let bookbarObserver: IntersectionObserver | undefined;

function watchBookbar() {
  bookbarObserver?.disconnect();
  const bookbar = document.querySelector<HTMLElement>('[data-blade-bookbar]');
  if (!bookbar) return;
  const targets = document.querySelectorAll<HTMLElement>('[data-blade-booking], [data-blade-footer]');
  const visible = new Set<Element>();
  bookbarObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => (entry.isIntersecting ? visible.add(entry.target) : visible.delete(entry.target)));
    bookbar.classList.toggle('is-hidden', visible.size > 0);
  });
  targets.forEach((target) => bookbarObserver!.observe(target));
}

function init() {
  syncBar();
  watchBookbar();
}

window.addEventListener('scroll', syncBar, { passive: true });
document.addEventListener('astro:page-load', init);
if (document.readyState !== 'loading') init();
else document.addEventListener('DOMContentLoaded', init);

export {};
