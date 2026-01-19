(function () {
  'use strict';

  const PARTIALS_BASE = '/src/partials/news/';
  const READY_EVENT = 'pfNewsPartialsReady';
  const sections = [
    { name: 'hero', selector: '[data-news-partial="hero"]', file: '01-hero' },
    { name: 'news-feed', selector: '[data-news-partial="news-feed"]', file: '02-news-feed' }
  ];

  let resolveReady;
  window.pfNewsPartialsReady = new Promise((resolve) => {
    resolveReady = resolve;
  });

  async function fetchText(url) {
    try {
      const response = await fetch(url, { credentials: 'same-origin' });
      return await response.text();
    } catch (error) {
      console.error('Unable to load news partial:', url, error);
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
