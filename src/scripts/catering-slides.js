(() => {
  'use strict';

  const PARTIALS_BASE = '/src/partials/catering/';
  const SLIDES = [
    { id: 'hero', label: 'Hero', file: '01-hero.html' },
    { id: 'menu', label: 'Catering menu', file: '02-catering-menu.html' },
    { id: 'pickup', label: 'Pickup catering', file: '03-pickup-catering.html' },
    { id: 'private-event', label: 'Private events', file: '04-private-event.html' },
    { id: 'book-party', label: 'Book a party', file: '05-book-party.html' }
  ];

  const slidesRoot = document.getElementById('slidesRoot');
  if (!slidesRoot || !SLIDES.length) return;

  const frames = [];
  const sectionsById = new Map();
  const MIN_FRAME_HEIGHT = 520;
  const FONT_READY_MESSAGE = 'pfCateringFontReady';
  const NAV_MESSAGE = 'pfCateringNavigate';
  const SCROLL_ANIM_SCRIPT = '/src/scripts/scroll-animations.js';
  const reduceMotion = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : false;
  const LOCAL_ORIGIN =
    window.location.origin || `${window.location.protocol}//${window.location.host}`;

  const getFrameContentHeight = (frame) => {
    if (!frame) return 0;
    try {
      const doc = frame.contentDocument || frame.contentWindow?.document;
      if (!doc) return 0;
      const { body, documentElement: html } = doc;
      const candidates = [
        body?.scrollHeight,
        body?.offsetHeight,
        html?.scrollHeight,
        html?.offsetHeight,
        html?.clientHeight
      ];
      const valid = candidates.filter((value) => typeof value === 'number' && Number.isFinite(value));
      if (valid.length) {
        return Math.max(...valid);
      }
    } catch (_) {
      // If we cannot read the frame content, fall back.
    }
    return 0;
  };

  const sizeFrame = (frame) => {
    if (!frame) return;
    const viewport = window.innerHeight || document.documentElement.clientHeight || 0;
    const contentHeight = getFrameContentHeight(frame);
    const height = Math.max(contentHeight || viewport || MIN_FRAME_HEIGHT, MIN_FRAME_HEIGHT);
    frame.style.height = `${height}px`;
  };

  const sizeAllFrames = () => {
    frames.forEach(sizeFrame);
  };

  const injectScrollAnimations = (frame) => {
    try {
      const doc = frame && (frame.contentDocument || frame.contentWindow?.document);
      if (!doc) return;
      if (doc.querySelector('script[data-pf-scroll-anim]')) return;
      const script = doc.createElement('script');
      script.src = SCROLL_ANIM_SCRIPT;
      script.defer = true;
      script.dataset.pfScrollAnim = '1';
      (doc.head || doc.documentElement || doc.body).appendChild(script);
    } catch (_) {
      /* ignore */
    }
  };

  const loadFrame = (frame) => {
    if (!frame) return;
    const src = frame.dataset.src;
    if (!src || frame.src === src) return;
    frame.src = src;
  };

  const observer = typeof IntersectionObserver === 'function'
    ? new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const section = entry.target;
              const frame = section.querySelector('iframe');
              if (frame) {
                loadFrame(frame);
                obs.unobserve(section);
              }
            }
          });
        },
        { rootMargin: '400px 0px', threshold: 0.05 }
      )
    : null;

  const revealObserver = !reduceMotion && typeof IntersectionObserver === 'function'
    ? new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              obs.unobserve(entry.target);
            }
          });
        },
        { rootMargin: '0px 0px -12%', threshold: 0.16 }
      )
    : null;

  SLIDES.forEach((slide, idx) => {
    const section = document.createElement('section');
    section.className = 'slide';
    section.dataset.slideId = `catering-${slide.id}`;
    section.setAttribute('aria-label', slide.label);
    section.style.setProperty('--reveal-delay', `${Math.min(idx * 0.05, 0.35)}s`);

    const frame = document.createElement('iframe');
    frame.className = 'slide-frame';
    frame.setAttribute('title', `Party Fowl — ${slide.label}`);
    frame.setAttribute('allow', 'autoplay; fullscreen');
    frame.setAttribute('loading', 'lazy');
    frame.setAttribute('scrolling', 'no');
    frame.setAttribute('frameborder', '0');
    frame.setAttribute('allowtransparency', 'true');
    frame.style.background = 'transparent';
    frame.style.backgroundColor = 'transparent';
    frame.style.backgroundImage = 'none';
    frame.style.border = '0';
    frame.dataset.src = PARTIALS_BASE + slide.file;
    frame.dataset.slideId = slide.id;
    frame.style.minHeight = `${MIN_FRAME_HEIGHT}px`;
    frame.style.overflow = 'hidden';

    frame.addEventListener('load', () => {
      injectScrollAnimations(frame);
      sizeFrame(frame);
      window.requestAnimationFrame(() => sizeFrame(frame));
    });

    section.appendChild(frame);
    slidesRoot.appendChild(section);
    frames.push(frame);
    sectionsById.set(slide.id, section);
    if (observer) {
      observer.observe(section);
    } else {
      loadFrame(frame);
    }
    if (revealObserver) {
      revealObserver.observe(section);
    } else {
      section.classList.add('is-visible');
    }
  });

  const eagerCount = Math.min(frames.length, 2);
  frames.slice(0, eagerCount).forEach(loadFrame);
  sizeAllFrames();

  const handleFontReadyMessage = (event) => {
    if (!event || !event.data || event.data.type !== FONT_READY_MESSAGE) return;
    if (event.origin && event.origin !== LOCAL_ORIGIN) return;
    const slideId = event.data.slideId;
    if (!slideId) return;
    const frame = frames.find((node) => node.dataset.slideId === slideId);
    if (!frame) return;
    sizeFrame(frame);
    window.requestAnimationFrame(() => sizeFrame(frame));
  };

  const scrollToSlide = (slideId) => {
    if (!slideId) return;
    const section = sectionsById.get(slideId);
    if (!section) return;
    try {
      section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (_) {
      section.scrollIntoView();
    }
  };

  const handleNavigationMessage = (event) => {
    if (!event || !event.data || event.data.type !== NAV_MESSAGE) return;
    if (event.origin && event.origin !== LOCAL_ORIGIN) return;
    scrollToSlide(event.data.slideId);
  };

  window.addEventListener('message', handleFontReadyMessage, false);
  window.addEventListener('message', handleNavigationMessage, false);

  const handleResize = () => sizeAllFrames();
  window.addEventListener('resize', handleResize, { passive: true });
})();
