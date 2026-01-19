
(function () {
  'use strict';

  const PARTIALS_BASE = '/src/partials/layout/';
  const VARIANTS = {
    header: { desktop: 'headerdesktop.html', mobile: 'headermobile.html' },
    footer: { desktop: 'footerdesktop.html', mobile: 'footermobile.html' }
  };
  const CTA_PARTIAL = '/src/partials/shared/slide-06-dont-wait-celebrate.html';
  const ABOUT_PARTIAL_DEFS = [
    { name: 'hero', path: '/src/partials/about/01-hero.html', key: 'about-hero' },
    { name: 'story', path: '/src/partials/about/02-story.html', key: 'about-story' },
    { name: 'differentiators', path: '/src/partials/about/03-differentiators.html', key: 'about-differentiators' },
    { name: 'heat', path: '/src/partials/about/04-heat.html', key: 'about-heat' },
    { name: 'vibe', path: '/src/partials/about/05-vibe.html', key: 'about-vibe' },
    { name: 'coop', path: '/src/partials/about/06-coop.html', key: 'about-coop' },
    { name: 'headed', path: '/src/partials/about/07-headed.html', key: 'about-headed' },
    { name: 'gallery', path: '/src/partials/about/08-gallery.html', key: 'about-gallery' }
  ];
  const ABOUT_PARTIAL_MAP = new Map(ABOUT_PARTIAL_DEFS.map((def) => [def.name, def]));
  const PATH_CANONICAL_MAP = new Map([
    ['/src/pages/home', '/'],
    ['/src/pages/about', '/about'],
    ['/src/pages/catering', '/catering'],
    ['/src/pages/news', '/news'],
    ['/src/pages/rewards', '/rewards'],
    ['/src/pages/location-details', '/locations/location-details'],
    ['/src/pages/events-deals', '/news'],
    ['/src/pages/visit', '/locations'],
    ['/src/pages/ordersnow', '/ordersnow'],
    ['/src/pages/menu', '/menu'],
    ['/src/pages/locations', '/locations'],
    ['/menu', '/menu'],
    ['/locations', '/locations']
  ]);
  const SRC_PAGES_PREFIX = '/src/pages/';
  const DEV_ROUTE_TARGETS = new Map([
    ['/', '/src/pages/home.html'],
    ['/menu', '/src/pages/menu.html'],
    ['/catering', '/src/pages/catering.html'],
    ['/news', '/src/pages/news.html'],
    ['/about', '/src/pages/about.html'],
    ['/locations', '/src/pages/locations.html'],
    ['/ordersnow', '/src/pages/ordersnow.html'],
    ['/rewards', '/src/pages/rewards.html'],
    ['/events-deals', '/events-deals.html'],
    ['/visit', '/src/pages/visit.html'],
    ['/locations/location-details', '/src/pages/location-details.html']
  ]);

  const BODY_PAGE_NAME = (() => {
    const body = typeof document !== 'undefined' ? document.body : null;
    return body && body.dataset ? (body.dataset.page || '') : '';
  })();
  const IS_CATERING_SLIDES_PAGE = BODY_PAGE_NAME === 'catering';

  const normalizePath = (pathname) => {
    if (!pathname) return '/';
    let normalized = pathname.split('#')[0].split('?')[0];
    if (!normalized.startsWith('/')) normalized = `/${normalized}`;
    if (normalized.length > 1 && normalized.endsWith('/')) {
      normalized = normalized.slice(0, -1);
    }
    if (normalized.toLowerCase().endsWith('.html')) {
      normalized = normalized.slice(0, -5);
    }
    return normalized;
  };

  const getCanonicalPathFromPathname = (pathname) => {
    const normalized = normalizePath(pathname);
    return PATH_CANONICAL_MAP.get(normalized) || normalized;
  };

  const highlightActiveNavLink = () => {
    if (!mounts || !mounts.head) return;
    const current = getCanonicalPathFromPathname(window.location.pathname);
    const navLinks = mounts.head.querySelectorAll('.nav-menu a');
    navLinks.forEach((link) => {
      const linkTarget = getCanonicalPathFromPathname(link.pathname || link.getAttribute('href'));
      const isActive = linkTarget === current;
      link.classList.toggle('is-active', isActive);
      if (isActive) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });
    const locationAction = mounts.head.querySelector('.nav-actions .btn-locations');
    if (locationAction) {
      const actionPath = getCanonicalPathFromPathname(locationAction.pathname || locationAction.getAttribute('href'));
      if (actionPath === current) {
        locationAction.setAttribute('aria-current', 'page');
      } else {
        locationAction.removeAttribute('aria-current');
      }
    }
  };
  const isRunningFromSrcPages = () => window.location.pathname.includes(SRC_PAGES_PREFIX);

  function rewriteDevNavigationLinks(root = document) {
    if (!isRunningFromSrcPages()) return;
    const anchors = root.querySelectorAll('a[href^="/"]');
    const origin = window.location.origin;
    anchors.forEach((anchor) => {
      const href = anchor.getAttribute('href') || '';
      if (!href) return;
      const canonical = getCanonicalPathFromPathname(href);
      const override = DEV_ROUTE_TARGETS.get(canonical);
      if (!override) return;
      try {
        const parsed = new URL(href, origin);
        const suffix = `${parsed.search}${parsed.hash}`;
        anchor.setAttribute('href', `${override}${suffix}`);
      } catch (_) {
        // ignore invalid href values
      }
    });
  }
  const HEADER_CSS_VAR = '--pf-header-height';
  const HEADER_EVENT_NAME = 'pfHeaderHeightChange';
  let headerResizeObserver = null;
  let lastHeaderHeight = -1;
  const MOBILE_DOCK_ID = 'pfMobileDock';
  const MOBILE_DOCK_HEIGHT_VAR = '--pf-mobile-dock-height';
  let dockResizeObserver = null;

  const isHome = () => !!document.getElementById('slidesRoot') && !IS_CATERING_SLIDES_PAGE;
  const mqDesktop = window.matchMedia(isHome() ? '(min-width: 1024px)' : '(min-width: 900px)');
  const isDesktop = () => mqDesktop.matches;

  let mounts = null;
  let cache = Object.create(null);
  let aboutSectionsMounted = false;

  function ensureMounts() {
    if (mounts) return mounts;
    const head = document.querySelector('[data-role="site-header"]') || (() => {
      const d = document.createElement('div');
      d.id = 'siteHeaderMount';
      d.dataset.role = 'site-header';
      document.body.insertBefore(d, document.body.firstChild);
      return d;
    })();
    const foot = document.querySelector('[data-role="site-footer"]') || (() => {
      const d = document.createElement('div');
      d.id = 'siteFooterMount';
      d.dataset.role = 'site-footer';
      document.body.appendChild(d);
      return d;
    })();
    mounts = { head, foot };
    return mounts;
  }

  function emitHeaderHeightEvent(value) {
    try {
      const evt = new CustomEvent(HEADER_EVENT_NAME, { detail: { height: value } });
      window.dispatchEvent(evt);
    } catch (_) {
      const evt = document.createEvent('Event');
      evt.initEvent(HEADER_EVENT_NAME, false, false);
      window.dispatchEvent(evt);
    }
  }

  function setHeaderHeightValue(height) {
    const safe = Math.max(0, Math.round(height || 0));
    if (safe === lastHeaderHeight) return;
    lastHeaderHeight = safe;
    try {
      document.documentElement.style.setProperty(HEADER_CSS_VAR, `${safe}px`);
    } catch (_) {}
    window.__pfHeaderHeight = safe;
    emitHeaderHeightEvent(safe);
  }

  function updateHeaderHeight() {
    try {
      const header = document.querySelector('.site-header');
      const rect = header ? header.getBoundingClientRect() : null;
      const height = rect ? rect.height : 0;
      setHeaderHeightValue(height);
    } catch (_) {
      setHeaderHeightValue(0);
    }
  }

  function watchHeaderResize() {
    const header = document.querySelector('.site-header');
    if (!header) return;
    if (headerResizeObserver) {
      headerResizeObserver.disconnect();
      headerResizeObserver = null;
    }
    if (typeof ResizeObserver === 'function') {
      headerResizeObserver = new ResizeObserver(() => {
        updateHeaderHeight();
      });
      headerResizeObserver.observe(header);
    }
  }

  function resolveDevRoute(pathname) {
    const canonical = getCanonicalPathFromPathname(pathname);
    if (!isRunningFromSrcPages()) return canonical;
    return DEV_ROUTE_TARGETS.get(canonical) || canonical;
  }

  function updateMobileDockHeight() {
    if (!document.body || !document.body.classList.contains('pf-has-mobile-dock')) return;
    const dock = document.getElementById(MOBILE_DOCK_ID);
    if (!dock) return;
    try {
      const height = dock.getBoundingClientRect().height;
      const safe = Math.max(0, Math.round(height || 0));
      document.documentElement.style.setProperty(MOBILE_DOCK_HEIGHT_VAR, `${safe}px`);
    } catch (_) {}
  }

  function watchMobileDockResize() {
    if (!document.body || !document.body.classList.contains('pf-has-mobile-dock')) return;
    const dock = document.getElementById(MOBILE_DOCK_ID);
    if (!dock) return;

    if (dockResizeObserver) {
      dockResizeObserver.disconnect();
      dockResizeObserver = null;
    }

    if (typeof ResizeObserver === 'function') {
      dockResizeObserver = new ResizeObserver(() => {
        updateMobileDockHeight();
      });
      dockResizeObserver.observe(dock);
    }
  }

  function shouldMountMobileDock() {
    if (!document.body || !document.body.classList.contains('non-home')) return false;
    if (isHome() || IS_CATERING_SLIDES_PAGE) return false;
    return true;
  }

  function bindDockNavigation(dock) {
    if (!dock) return;
    const attach = (node, path) => {
      if (!node || node.tagName === 'A' || node.dataset.pfDockBound === 'true') return;
      node.dataset.pfDockBound = 'true';
      node.addEventListener('click', () => {
        window.location.href = resolveDevRoute(path);
      });
    };

    attach(dock.querySelector('.dock-btn--locations'), '/locations');
    attach(dock.querySelector('.dock-btn--order'), '/ordersnow');
  }

  function mountMobileDock() {
    if (!shouldMountMobileDock()) return;

    const existingDock = document.getElementById(MOBILE_DOCK_ID) || document.querySelector('body.non-home .mobile-dock');
    if (existingDock) {
      if (!existingDock.id) existingDock.id = MOBILE_DOCK_ID;
      document.body.classList.add('pf-has-mobile-dock');
      bindDockNavigation(existingDock);
      rewriteDevNavigationLinks(existingDock);
      window.requestAnimationFrame(() => {
        updateMobileDockHeight();
        watchMobileDockResize();
      });
      return;
    }

    const dock = document.createElement('div');
    dock.id = MOBILE_DOCK_ID;
    dock.className = 'mobile-dock';
    dock.setAttribute('aria-label', 'Quick actions on mobile');
    dock.innerHTML = `
      <div class="mobile-dock-inner">
        <button type="button" class="dock-btn dock-btn--locations" aria-label="Locations">
          <span class="dock-icon" aria-hidden="true"></span>
          <span class="dock-label">Locations</span>
        </button>
        <button type="button" class="dock-btn dock-btn--order" aria-label="Order Now">
          <span class="dock-icon" aria-hidden="true"></span>
          <span class="dock-label">Order Now</span>
        </button>
      </div>
    `.trim();

    document.body.appendChild(dock);
    document.body.classList.add('pf-has-mobile-dock');

    bindDockNavigation(dock);
    rewriteDevNavigationLinks(dock);

    window.requestAnimationFrame(() => {
      updateMobileDockHeight();
      watchMobileDockResize();
    });
  }

  function cleanupStyles(key) {
    const nodes = document.querySelectorAll(`style[data-layout-style="${key}"]`);
    nodes.forEach((n) => n.parentNode && n.parentNode.removeChild(n));
  }

  function unwrapPlaceholder(node) {
    if (!node) return;
    const parent = node.parentNode;
    if (!parent) return;
    while (node.firstChild) {
      parent.insertBefore(node.firstChild, node);
    }
    parent.removeChild(node);
  }

  function execScriptNode(node, scope, anchor) {
    const s = document.createElement('script');
    // Copy attributes if any
    Array.from(node.attributes || []).forEach(a => s.setAttribute(a.name, a.value));
    s.textContent = node.textContent || '';
    // Append near scope (mount) to keep ordering reasonable
    (scope || document.body).insertBefore(s, anchor || null);
  }

  async function fetchPartial(url) {
    try {
      if (cache[url]) return cache[url];
      const res = await fetch(url, { credentials: 'same-origin' });
      const txt = await res.text();
      cache[url] = txt || '';
      return cache[url];
    } catch (_) {
      return '';
    }
  }

  function parseAndMount(html, mount, key, options = {}) {
    function getAssetsRoot() {
      try {
        const p = location.pathname || '';
        const i = p.indexOf('/src/');
        if (i >= 0) return p.slice(0, i + 5) + 'assets/'; // '/src/' + 'assets/'
        // Fallback: relative to page
        return '../assets/';
      } catch (_) {
        return '../assets/';
      }
    }

    function rewriteAttrUrl(val, assetsRoot) {
      if (!val) return val;
      if (/^([a-z]+:)?\/\//i.test(val) || /^data:/i.test(val)) return val;
      const idx = val.indexOf('assets/');
      if (idx >= 0) {
        const rest = val.slice(idx + 'assets/'.length);
        return assetsRoot + rest;
      }
      return val;
    }

    function rewriteCssUrls(cssText, assetsRoot) {
      if (!cssText) return '';
      return cssText.replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/gi, (match, quote, path) => {
        if (/^([a-z]+:)?\/\//i.test(path) || /^data:/i.test(path)) {
          return match;
        }
        const idx = path.indexOf('assets/');
        if (idx >= 0) {
          const rest = path.slice(idx + 'assets/'.length);
          const rewritten = assetsRoot + rest;
          const q = quote || '';
          return `url(${q}${rewritten}${q})`;
        }
        return match;
      });
    }

    // Clear previous content and styles
    while (mount.firstChild) mount.removeChild(mount.firstChild);
    cleanupStyles(key);

    if (!html || !html.trim()) {
      mount.style.display = 'none';
      return;
    }
    mount.style.display = '';

    const tmp = document.createElement('div');
    tmp.innerHTML = html;
    const frag = document.createDocumentFragment();
    const assetsRoot = getAssetsRoot();

    const styles = Array.from(tmp.querySelectorAll('style'));
    styles.forEach((st) => {
      const copy = document.createElement('style');
      copy.type = 'text/css';
      copy.setAttribute('data-layout-style', key);
      copy.textContent = rewriteCssUrls(st.textContent || '', assetsRoot);
      document.head.appendChild(copy);
      st.parentNode && st.parentNode.removeChild(st);
    });

    const scripts = Array.from(tmp.querySelectorAll('script'));
    scripts.forEach((sc) => sc.parentNode && sc.parentNode.removeChild(sc));

    // Rewrite asset urls in attributes
    Array.from(tmp.querySelectorAll('[src], [href]')).forEach((el) => {
      ['src', 'href'].forEach((attr) => {
        if (!el.hasAttribute(attr)) return;
        const v = el.getAttribute(attr) || '';
        const nv = rewriteAttrUrl(v, assetsRoot);
        if (nv !== v) el.setAttribute(attr, nv);
      });
    });

    Array.from(tmp.childNodes).forEach((n) => frag.appendChild(n));
    mount.appendChild(frag);

    const { executeScripts = true } = options;
    if (executeScripts) {
      scripts.forEach((sc) => execScriptNode(sc, mount));
    }

    return scripts;
  }

  async function mountCta() {
    const ctaMount = document.querySelector('[data-role="cta-dont-wait"]');
    if (!ctaMount) return;
    const html = await fetchPartial(CTA_PARTIAL);
    parseAndMount(html, ctaMount, 'cta');
  }

  async function mountAboutSections() {
    const placeholders = Array.from(document.querySelectorAll('[data-about-partial]'));
    if (!placeholders.length) return;

    for (const placeholder of placeholders) {
      const slug = (placeholder.dataset.aboutPartial || '').trim();
      if (!slug) continue;
      const entry = ABOUT_PARTIAL_MAP.get(slug);
      if (!entry) continue;

      const html = await fetchPartial(entry.path);
      if (!html) continue;

      const scripts = parseAndMount(html, placeholder, entry.key, { executeScripts: false }) || [];
      const insertionParent = placeholder.parentNode;
      const insertionAnchor = placeholder.nextSibling;
      unwrapPlaceholder(placeholder);
      if (insertionParent && scripts.length) {
        // Templates are inert, so we re-insert the scripts after the section lands in the DOM.
        scripts.forEach((sc) => execScriptNode(sc, insertionParent, insertionAnchor));
      }
    }
  }

  async function mountPartials() {
    ensureMounts();
    const variant = isDesktop() ? 'desktop' : 'mobile';
    const headerURL = PARTIALS_BASE + VARIANTS.header[variant];
    const footerURL = PARTIALS_BASE + VARIANTS.footer[variant];

    const [hHTML, fHTML] = await Promise.all([fetchPartial(headerURL), fetchPartial(footerURL)]);
    parseAndMount(hHTML, mounts.head, 'header');
    parseAndMount(fHTML, mounts.foot, 'footer');
    await mountCta();
    if (!aboutSectionsMounted) {
      aboutSectionsMounted = true;
      await mountAboutSections();
      if (typeof window !== "undefined") {
        try {
          window.dispatchEvent(new CustomEvent("pfAboutSectionsMounted"));
        } catch (_) {
          const evt = document.createEvent("Event");
          evt.initEvent("pfAboutSectionsMounted", false, false);
          window.dispatchEvent(evt);
        }
      }
    }
    rewriteDevNavigationLinks();
    highlightActiveNavLink();
    mountMobileDock();

    watchHeaderResize();
    updateHeaderHeight();

    mounts.head.dataset.variant = variant;
    mounts.foot.dataset.variant = variant;
  }

  async function remountIfNeeded() {
    if (!mounts) return mountPartials();
    const current = mounts.head && mounts.head.dataset.variant || '';
    const next = isDesktop() ? 'desktop' : 'mobile';
    if (current !== next) {
      // Preserve viewport anchor while switching header variant if heights differ
      const yBefore = window.scrollY || window.pageYOffset || 0;
      await mountPartials();
      // If header height changed significantly, adjust scroll to compensate
      try {
        const headerEl = mounts.head.querySelector('.site-header');
        const h = headerEl ? headerEl.getBoundingClientRect().height : 0;
        // Optionally adjust scroll by small delta if needed (kept minimal here)
        if (h && Math.abs((window.scrollY || 0) - yBefore) > 2) {
          window.scrollTo(0, yBefore);
        }
      } catch (_) {}
    }
  }

  function initContactEnhancements() {
    if (!document.getElementById('slidesRoot')) return;

    const MAX_TRIES = 30;
    const TRY_DELAY_MS = 150;

    const decorateContactSlide = () => {
      const slide = document.querySelector('.slide[data-slide-id="home-08-contact"]');
      if (!slide) return null;
      if (!slide.id) slide.id = 'contact';
      slide.classList.add('pf-contact');
      return slide;
    };

    const setStatus = (statusEl, msg, kind) => {
      if (!statusEl) return;
      statusEl.textContent = msg || '';
      statusEl.classList.remove('is-success', 'is-error');
      if (kind === 'success') statusEl.classList.add('is-success');
      if (kind === 'error') statusEl.classList.add('is-error');
      statusEl.hidden = !(msg && msg.trim());
    };

    const bindContactForm = (frame) => {
      try {
        const doc = frame && (frame.contentDocument || frame.contentWindow?.document);
        if (!doc) return;
        const section = doc.querySelector('#contact.pf-contact') || doc.querySelector('.pf-contact');
        if (!section) return;
        const form = section.querySelector('form');
        if (!form || form.dataset.pfBound === 'true') return;

        const statusEl = form.querySelector('[data-role="pf-contact-validation"]');
        form.dataset.pfBound = 'true';

        form.addEventListener('submit', (event) => {
          event.preventDefault();
          const valid = typeof form.checkValidity === 'function' ? form.checkValidity() : true;
          if (!valid) {
            setStatus(statusEl, 'Please complete the required fields.', 'error');
            try { if (typeof form.reportValidity === 'function') form.reportValidity(); } catch (_) {}
            return;
          }
          setStatus(statusEl, 'Thanks! We’ll be in touch soon.', 'success');
        });

        form.addEventListener('input', () => {
          if (!statusEl || statusEl.hidden) return;
          setStatus(statusEl, '', '');
        });
      } catch (_) {
        // ignore cross-document access issues
      }
    };

    const attachListeners = () => {
      const slide = decorateContactSlide();
      if (!slide) return false;

      const frames = Array.from(slide.querySelectorAll('iframe.slide-frame'));
      if (!frames.length) return true;

      frames.forEach((frame) => {
        if (frame.dataset.pfContactFrameBound === 'true') return;
        frame.dataset.pfContactFrameBound = 'true';

        frame.addEventListener('load', () => bindContactForm(frame));
        bindContactForm(frame);
      });

      return true;
    };

    let tries = 0;
    const tick = () => {
      tries += 1;
      if (attachListeners() || tries >= MAX_TRIES) return;
      window.setTimeout(tick, TRY_DELAY_MS);
    };

    tick();
  }

  function init() {
    mountPartials();
    if (mqDesktop.addEventListener) mqDesktop.addEventListener('change', remountIfNeeded);
    else if (mqDesktop.addListener) mqDesktop.addListener(remountIfNeeded);
    window.addEventListener('resize', remountIfNeeded);
    window.addEventListener('resize', updateHeaderHeight, { passive: true });
    window.addEventListener('resize', updateMobileDockHeight, { passive: true });
    initContactEnhancements();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
