(() => {
  const SELECTOR = 'section.cta[aria-label="CTA Party Fowl"]';
  const MUTATION_OPTIONS = { childList: true, subtree: true };
  let observer = null;

  const reduceMotionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  const prefersReducedMotion = () => (reduceMotionQuery ? reduceMotionQuery.matches : false);

  const hydrateImage = (img) => {
    if (!img) return;
    const src = img.getAttribute('data-src');
    const fallback = img.getAttribute('data-fallback');
    const setSrc = (value) => {
      if (!value || img.getAttribute('src') === value) return;
      img.setAttribute('src', value);
    };
    if (src) {
      setSrc(src);
      img.removeAttribute('data-src');
    } else if (fallback) {
      setSrc(fallback);
    }
    if (fallback) {
      img.addEventListener(
        'error',
        () => {
          setSrc(fallback);
        },
        { once: true }
      );
    }
  };

  const hydrateDeferredVideoSources = (video) => {
    if (!video) return;
    let touched = false;
    const dataSrc = video.getAttribute('data-src') || video.dataset?.src;
    if (dataSrc && !video.getAttribute('src')) {
      try {
        video.setAttribute('src', dataSrc);
        video.removeAttribute('data-src');
        if (video.dataset) delete video.dataset.src;
      } catch (_) {
        // ignore write errors in strict mode
      }
      touched = true;
    }
    const sources = Array.from(video.querySelectorAll('source[data-src]'));
    sources.forEach((source) => {
      const src = source.getAttribute('data-src');
      if (!src || source.getAttribute('src')) return;
      try {
        source.setAttribute('src', src);
        source.removeAttribute('data-src');
      } catch (_) {
        return;
      }
      touched = true;
    });
    if (touched) {
      try {
        video.load();
      } catch (_) {}
    }
    const wantsAutoplay = video.hasAttribute('autoplay') || video.dataset?.autoplay === '1';
    if (!prefersReducedMotion() && wantsAutoplay) {
      try {
        video.muted = true;
        video.playsInline = true;
        const promise = video.play();
        if (promise && typeof promise.catch === 'function') promise.catch(() => {});
      } catch (_) {}
    } else if (prefersReducedMotion() && wantsAutoplay) {
      try {
        video.pause();
      } catch (_) {}
    }
  };

  const hydrateSection = (section) => {
    if (!section || section.dataset?.slide06Hydrated === '1') return;
    const bgImage = section.querySelector('img.cta-bg[data-src], img.cta-bg');
    if (bgImage) hydrateImage(bgImage);
    const video = section.querySelector('video[data-src], video');
    if (video) hydrateDeferredVideoSources(video);
    section.dataset.slide06Hydrated = '1';
  };

  const hydrateAll = () => {
    const sections = Array.from(document.querySelectorAll(SELECTOR));
    sections.forEach(hydrateSection);
  };

  const ensureObserver = () => {
    if (observer || !window.MutationObserver || !document.body) return;
    observer = new MutationObserver(() => hydrateAll());
    observer.observe(document.body, MUTATION_OPTIONS);
  };

  const init = () => {
    hydrateAll();
    ensureObserver();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
