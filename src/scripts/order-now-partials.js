(function () {
  'use strict';

  const PARTIALS_BASE = '/src/partials/order-now/';
  const READY_EVENT = 'pfOrderNowPartialsReady';
  const sections = [
    { name: 'hero', selector: '[data-order-now-partial="hero"]', file: '01-hero' },
    { name: 'order-options', selector: '[data-order-now-partial="order-options"]', file: '02-order-options' },
    { name: 'location-finder', selector: '[data-order-now-partial="location-finder"]', file: '03-location-finder' },
    { name: 'whats-hot', selector: '[data-order-now-partial="whats-hot"]', file: '04-whats-hot' },
    { name: 'partners', selector: '[data-order-now-partial="partners"]', file: '05-partners' },
    { name: 'faq', selector: '[data-order-now-partial="faq"]', file: '06-faq' }
  ];

  let resolveReady;
  window.pfOrderNowPartialsReady = new Promise((resolve) => {
    resolveReady = resolve;
  });

  async function fetchText(url) {
    try {
      const response = await fetch(url, { credentials: 'same-origin' });
      return await response.text();
    } catch (error) {
      console.error('Unable to load order now partial:', url, error);
      return '';
    }
  }

  async function loadSection(section) {
    const mount = document.querySelector(section.selector);
    if (!mount) return;
    const filename = section.file || section.name;
    const html = await fetchText(`${PARTIALS_BASE}${filename}.html`);
    if (!html.trim()) return;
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
