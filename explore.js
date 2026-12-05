(() => {
  'use strict';

  // UGC project category filter; each category includes related project labels.
  const filterButtons = document.querySelectorAll('[data-project-filter]');
  const projectCards = document.querySelectorAll('[data-project-card]');
  if (!filterButtons.length || !projectCards.length) return;

  const categoryPatterns = {
    travel: /travel/i,
    lifestyle: /lifestyle|products/i,
    wellness: /wellness|health/i,
    'finance-tech': /finance|technology|tech|education/i
  };

  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const filter = button.dataset.projectFilter;
      filterButtons.forEach((item) => {
        const active = item === button;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-pressed', String(active));
      });

      projectCards.forEach((card) => {
        const category = card.dataset.category || '';
        const matches = filter === 'all' || Boolean(categoryPatterns[filter]?.test(category));
        card.hidden = !matches;
      });
    });
  });
})();
