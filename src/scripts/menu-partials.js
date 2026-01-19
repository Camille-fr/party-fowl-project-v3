(function () {
  'use strict';

  const PARTIALS_BASE = '/src/partials/menu/';
  const READY_EVENT = 'pfMenuPartialsReady';
  const sections = [
    { name: 'hero', selector: '[data-menu-partial="hero"]', file: '01-hero' },
    { name: 'category-nav', selector: '[data-menu-partial="category-nav"]', file: '02-category-nav' },
    { name: 'menu-grid', selector: '[data-menu-partial="menu-grid"]', file: '03-menu-grid' },
    { name: 'section-weekend-brunch', selector: '[data-menu-partial="section-weekend-brunch"]', file: '04-section-weekend-brunch' },
    { name: 'section-for-the-table', selector: '[data-menu-partial="section-for-the-table"]', file: '05-section-for-the-table' },
    { name: 'section-soups-salads', selector: '[data-menu-partial="section-soups-salads"]', file: '06-section-soups-salads' },
    { name: 'section-hot-chicken', selector: '[data-menu-partial="section-hot-chicken"]', file: '07-section-hot-chicken' },
    { name: 'section-handhelds', selector: '[data-menu-partial="section-handhelds"]', file: '08-section-handhelds' },
    { name: 'section-sides', selector: '[data-menu-partial="section-sides"]', file: '09-section-sides' },
    { name: 'section-tasty-treats', selector: '[data-menu-partial="section-tasty-treats"]', file: '10-section-tasty-treats' },
    { name: 'happy-hour', selector: '[data-menu-partial="happy-hour"]', file: '11-happy-hour' },
    { name: 'cta', selector: '[data-menu-partial="cta"]', file: '12-cta' }
  ];

  let resolveReady;
  window.pfMenuPartialsReady = new Promise((resolve) => {
    resolveReady = resolve;
  });

  async function fetchText(url) {
    try {
      const response = await fetch(url, { credentials: 'same-origin' });
      return await response.text();
    } catch (error) {
      console.error('Unable to load menu partial:', url, error);
      return '';
    }
  }

  async function loadSection(section) {
    const mount = document.querySelector(section.selector);
    if (!mount) {
      return;
    }
    const filename = section.file || section.name;
    const html = await fetchText(`${PARTIALS_BASE}${filename}.html`);
    if (!html.trim()) {
      return;
    }
    const fragment = document.createRange().createContextualFragment(html);
    mount.replaceWith(fragment);
  }

  function notifyReady() {
    if (typeof resolveReady === 'function') {
      resolveReady();
      resolveReady = null;
    }
    window.dispatchEvent(new Event(READY_EVENT));
  }

  async function init() {
    try {
      for (const section of sections) {
        await loadSection(section);
      }
    } finally {
      notifyReady();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
