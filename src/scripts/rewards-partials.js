(function () {
  'use strict';

  const PARTIALS_BASE = '/src/partials/rewards/';
  const READY_EVENT = 'pfRewardsPartialsReady';
  const sections = [
    { name: 'hero', selector: '[data-rewards-partial="hero"]', file: '01-hero' },
    { name: 'tiers', selector: '[data-rewards-partial="tiers"]', file: '02-tiers' },
    { name: 'benefits', selector: '[data-rewards-partial="benefits"]', file: '03-benefits' },
    { name: 'how-it-works', selector: '[data-rewards-partial="how-it-works"]', file: '04-how-it-works' },
    { name: 'gallery', selector: '[data-rewards-partial="gallery"]', file: '05-gallery' }
  ];

  let resolveReady;
  window.pfRewardsPartialsReady = new Promise((resolve) => {
    resolveReady = resolve;
  });

  async function fetchText(url) {
    try {
      const response = await fetch(url, { credentials: 'same-origin' });
      return await response.text();
    } catch (error) {
      console.error('Unable to load rewards partial:', url, error);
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
