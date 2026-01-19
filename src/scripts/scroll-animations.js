(() => {
  'use strict';

  const doc = typeof document !== 'undefined' ? document : null;
  if (!doc || doc.documentElement.dataset.pfScrollAnim === '1') return;
  doc.documentElement.dataset.pfScrollAnim = '1';

  const STYLE_ID = 'pf-scroll-animations';
  const TARGET_SELECTORS = [
    'main > section',
    'main section',
    '.pf-section',
    '.pf-band',
    '.hero',
    '.cta',
    '.pf-grid > *',
    '.menu-card',
    '.happy-hour-card',
    '.location-card',
    '.news-card',
    '.gallery .gallery-item',
    '.pf-card',
    '[data-animate-on-scroll]'
  ];
  const SKIP_CONTAINERS = ['[data-role="site-header"]', '.site-header', '[data-role="site-footer"]', '.site-footer'];
  const prefersReduced = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  let reduceMotion = !!(prefersReduced && prefersReduced.matches);

  function injectStyles(targetDoc = doc) {
    if (!targetDoc || targetDoc.getElementById(STYLE_ID)) return;
    const style = targetDoc.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
:root {
  --pf-anim-ease-soft: cubic-bezier(0.22, 0.78, 0.24, 1);
  --pf-anim-ease-quick: cubic-bezier(0.32, 0.72, 0.22, 1);
}
.pf-animate,
.pf-reveal {
  transition:
    opacity var(--pf-anim-duration, 0.9s) var(--pf-anim-ease-soft),
    transform var(--pf-anim-duration, 0.9s) var(--pf-anim-ease-soft),
    filter calc(var(--pf-anim-duration, 0.9s) * 0.9) var(--pf-anim-ease-soft);
  will-change: transform, opacity, filter;
}
.pf-animate[data-anim-prepared],
.pf-reveal[data-anim-prepared] {
  --pf-anim-x: var(--pf-anim-x, 0px);
  --pf-anim-y: var(--pf-anim-y, 22px);
  --pf-anim-scale: var(--pf-anim-scale, 0.985);
  --pf-anim-tilt: var(--pf-anim-tilt, 0deg);
  --pf-anim-blur: var(--pf-anim-blur, 12px);
  --pf-anim-sat: var(--pf-anim-sat, 0.9);
  opacity: 0;
  transform: translate3d(var(--pf-anim-x), var(--pf-anim-y), 0) scale(var(--pf-anim-scale)) rotateX(var(--pf-anim-tilt));
  filter: blur(var(--pf-anim-blur)) saturate(var(--pf-anim-sat));
}
.pf-animate.is-visible,
.pf-reveal.is-revealed,
.pf-reveal.is-visible {
  opacity: 1;
}
@media (min-width: 960px) {
  .pf-animate[data-anim-prepared],
  .pf-reveal[data-anim-prepared] {
    --pf-anim-y: 30px;
    --pf-anim-scale: 0.982;
    --pf-anim-tilt: 0.65deg;
    --pf-anim-blur: 16px;
  }
}
@media (max-width: 899px) {
  .pf-animate[data-anim-prepared],
  .pf-reveal[data-anim-prepared] {
    --pf-anim-y: 18px;
    --pf-anim-scale: 0.993;
    --pf-anim-blur: 9px;
    --pf-anim-sat: 0.94;
  }
}
@media (max-width: 640px) {
  .pf-animate[data-anim-prepared],
  .pf-reveal[data-anim-prepared] {
    --pf-anim-y: 14px;
    --pf-anim-scale: 1;
    --pf-anim-blur: 7px;
    --pf-anim-tilt: 0deg;
  }
}
.pf-animate[data-anim-direction="left"][data-anim-prepared],
.pf-reveal[data-anim-direction="left"][data-anim-prepared] {
  --pf-anim-x: -12px;
  --pf-anim-y: 0px;
  --pf-anim-tilt: -0.35deg;
}
.pf-animate[data-anim-direction="right"][data-anim-prepared],
.pf-reveal[data-anim-direction="right"][data-anim-prepared] {
  --pf-anim-x: 12px;
  --pf-anim-y: 0px;
  --pf-anim-tilt: 0.35deg;
}
.pf-animate[data-anim-direction="rise"][data-anim-prepared],
.pf-reveal[data-anim-direction="rise"][data-anim-prepared] {
  --pf-anim-y: 26px;
  --pf-anim-x: 0px;
}
.pf-animate[data-anim-seamless="1"][data-anim-prepared],
.pf-reveal[data-anim-seamless="1"][data-anim-prepared] {
  --pf-anim-y: 12px;
  --pf-anim-blur: 6px;
}
@media (prefers-reduced-motion: reduce) {
  .pf-animate,
  .pf-reveal {
    opacity: 1 !important;
    transform: none !important;
    filter: none !important;
    transition: none !important;
  }
}
    `;
    (targetDoc.head || targetDoc.documentElement).appendChild(style);
  }

  function inViewport(el) {
    if (!el || typeof el.getBoundingClientRect !== 'function') return false;
    const rect = el.getBoundingClientRect();
    const vh = window.innerHeight || doc.documentElement.clientHeight || 0;
    return rect.top < vh * 0.9 && rect.bottom > vh * 0.08;
  }

  const seen = new WeakSet();
  let sequence = 0;
  let io = null;

  function shouldSkip(el) {
    if (!el || seen.has(el)) return true;
    if (el.nodeType !== 1) return true;
    if (el.closest && el.closest('[data-pf-no-anim]')) return true;
    if (el.hasAttribute && el.hasAttribute('data-slide-id')) return true;
    if (SKIP_CONTAINERS.some((sel) => el.closest(sel))) return true;
    return false;
  }

  function directionFor(el, idx) {
    if (!el || typeof el.matches !== 'function') return '';
    if (el.dataset && el.dataset.animDirection) return el.dataset.animDirection;
    if (el.matches('.hero, .section--hero')) return 'rise';
    if (el.matches('.menu-card, .happy-hour-card, .location-card, .news-card, .pf-grid > *, .gallery .gallery-item, .pf-card')) {
      return idx % 2 === 0 ? 'left' : 'right';
    }
    return '';
  }

  function applyDirection(el, dir) {
    if (!el || !dir) return;
    try {
      el.dataset.animDirection = dir;
    } catch (_) {}
  }

  function markVisible(el) {
    if (!el) return;
    el.classList.add('is-visible');
    el.classList.add('is-revealed');
    el.removeAttribute('data-anim-prepared');
    if (el.dataset) delete el.dataset.pfAnimQueued;
    if (el.style) el.style.removeProperty('--pf-anim-delay');
    if (io) io.unobserve(el);
  }

  function parseDelaySeconds(el) {
    if (!el || !el.style) return 0;
    const raw = el.style.getPropertyValue('--pf-anim-delay') || '';
    const num = Number.parseFloat(raw);
    return Number.isFinite(num) ? Math.max(0, num) : 0;
  }

  function parseDurationSeconds(el) {
    if (!el || !el.style) return 0.9;
    const raw = el.style.getPropertyValue('--pf-anim-duration') || '';
    const num = Number.parseFloat(raw);
    return Number.isFinite(num) ? Math.max(0.1, num) : 0.9;
  }

  function restoreTransition(el) {
    if (!el || !el.dataset) return;
    const prev = el.dataset.pfAnimPrevTransition;
    if (typeof prev === 'string') {
      el.style.transition = prev;
    }
    if (el.style) {
      el.style.removeProperty('--pf-anim-duration');
    }
    delete el.dataset.pfAnimPrevTransition;
  }

  function queueReveal(el) {
    if (!el) return;
    if (el.dataset && el.dataset.pfAnimQueued === '1') return;
    if (el.dataset) el.dataset.pfAnimQueued = '1';
    if (io) io.unobserve(el);
    const delaySeconds = parseDelaySeconds(el);
    const durationSeconds = parseDurationSeconds(el);
    const totalMs = Math.round((delaySeconds + durationSeconds) * 1000);
    const run = () => {
      markVisible(el);
      if (totalMs > 0) {
        window.setTimeout(() => restoreTransition(el), totalMs + 40);
      } else {
        restoreTransition(el);
      }
    };
    if (delaySeconds > 0) {
      window.setTimeout(run, Math.round(delaySeconds * 1000));
    } else {
      run();
    }
  }

  function prep(el) {
    if (shouldSkip(el)) return;
    seen.add(el);
    if (el.dataset && !el.dataset.pfAnimPrevTransition) {
      try {
        const computed = window.getComputedStyle ? window.getComputedStyle(el) : null;
        if (computed && typeof computed.transition === 'string') {
          el.dataset.pfAnimPrevTransition = computed.transition;
        }
      } catch (_) {
        /* ignore */
      }
    }
    el.classList.add('pf-animate');
    el.classList.add('pf-reveal');
    if (reduceMotion) {
      markVisible(el);
      restoreTransition(el);
      return;
    }
    el.setAttribute('data-anim-prepared', '1');
    const order = sequence++;
    const delay = Math.min(order * 0.045, 0.55);
    el.style.setProperty('--pf-anim-delay', `${delay.toFixed(3)}s`);
    const duration = el.matches('.menu-card, .location-card, .news-card, .gallery .gallery-item, .pf-card') ? 0.85 : 0.95;
    el.style.setProperty('--pf-anim-duration', `${duration}s`);
    const dir = directionFor(el, order);
    applyDirection(el, dir);

    if (!io) {
      queueReveal(el);
      return;
    }
    if (inViewport(el)) {
      queueReveal(el);
    } else {
      io.observe(el);
    }
  }

  function collectTargets(root = doc) {
    const nodes = new Set();
    if (!root) return [];
    TARGET_SELECTORS.forEach((selector) => {
      try {
        const list = root.querySelectorAll(selector);
        list.forEach((node) => nodes.add(node));
      } catch (_) {
        /* ignore invalid selectors */
      }
    });
    if (root.nodeType === 1) {
      TARGET_SELECTORS.forEach((selector) => {
        if (root.matches && root.matches(selector)) nodes.add(root);
      });
    }
    return Array.from(nodes);
  }

  function scan(root = doc) {
    const candidates = collectTargets(root);
    candidates.forEach((el) => prep(el));
  }

  function setupObserver() {
    if (reduceMotion || typeof IntersectionObserver === 'undefined') {
      io = null;
      return;
    }
    io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting || entry.intersectionRatio > 0) {
            queueReveal(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -12%', threshold: 0.16 }
    );
  }

  function setupMutationWatcher() {
    if (reduceMotion || typeof MutationObserver !== 'function') return;
    try {
      const mo = new MutationObserver((records) => {
        records.forEach((record) => {
          record.addedNodes.forEach((node) => {
            if (node.nodeType !== 1) return;
            scan(node);
          });
        });
      });
      if (doc.body) mo.observe(doc.body, { childList: true, subtree: true });
    } catch (_) {
      /* ignore mutation observer errors */
    }
  }

  function init() {
    injectStyles();
    setupObserver();
    scan(doc);
    setupMutationWatcher();
    window.addEventListener('pfAboutSectionsMounted', () => scan(doc));
    window.addEventListener('pfMenuPartialsReady', () => scan(doc));
  }

  if (prefersReduced && typeof prefersReduced.addEventListener === 'function') {
    prefersReduced.addEventListener('change', (event) => {
      reduceMotion = !!event.matches;
      if (reduceMotion) {
        io = null;
        Array.from(doc.querySelectorAll('.pf-animate')).forEach((el) => markVisible(el));
      } else {
        setupObserver();
        scan(doc);
      }
    });
  } else if (prefersReduced && typeof prefersReduced.addListener === 'function') {
    prefersReduced.addListener((event) => {
      reduceMotion = !!event.matches;
      if (reduceMotion) {
        io = null;
        Array.from(doc.querySelectorAll('.pf-animate')).forEach((el) => markVisible(el));
      } else {
        setupObserver();
        scan(doc);
      }
    });
  }

  if (doc.readyState === 'loading') {
    doc.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
