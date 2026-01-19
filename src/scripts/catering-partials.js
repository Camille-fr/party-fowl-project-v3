(function () {
  'use strict';

  const PARTIALS_BASE = '/src/partials/catering/';
  const READY_EVENT = 'pfCateringPartialsReady';
  const sections = [
    { name: 'hero', selector: '[data-catering-partial="hero"]', file: '01-hero' },
    { name: 'secondary-nav', selector: '[data-catering-partial="secondary-nav"]', file: '02-secondary-nav' },
    { name: 'catering-menu-grid', selector: '[data-catering-partial="catering-menu-grid"]', file: '03-catering-menu-grid' },
    { name: 'pickup-catering', selector: '[data-catering-partial="pickup-catering"]', file: '04-pickup-catering' },
    { name: 'faq', selector: '[data-catering-partial="faq"]', file: '06-faq' },
    { name: 'book-a-party-form', selector: '[data-catering-partial="book-a-party-form"]', file: '07-book-a-party-form' }
  ];
  let resolveReady;
  window.pfCateringPartialsReady = new Promise((resolve) => {
    resolveReady = resolve;
  });

  async function fetchText(url) {
    try {
      const response = await fetch(url, { credentials: 'same-origin' });
      return await response.text();
    } catch (error) {
      console.error('Unable to load catering partial:', url, error);
      return '';
    }
  }

  async function loadSharedStyles() {
    const html = await fetchText(PARTIALS_BASE + 'shared.html');
    if (!html.trim()) return;
    const temp = document.createElement('div');
    temp.innerHTML = html;
    temp.querySelectorAll('style').forEach((style) => {
      document.head.appendChild(style);
    });
  }

  async function loadSection(section) {
    const mount = document.querySelector(section.selector);
    if (!mount) return;
    const filename = section.file || section.name;
    const html = await fetchText(PARTIALS_BASE + filename + '.html');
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
      await loadSharedStyles();
      await Promise.all(sections.map(loadSection));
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
