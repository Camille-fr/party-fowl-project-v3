(() => {
  "use strict";

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pointerFine = window.matchMedia("(pointer: fine)").matches;
  if (prefersReduced || !pointerFine) return;

  const baseConfig = {
    baseMaxBoost: 0.62,
    falloff: 0.92,
    maxTilt: 3.2,
    verticalPull: 3,
    smoothing: 0.22
  };
  const { baseMaxBoost, falloff, maxTilt, verticalPull, smoothing } = baseConfig;

  const ensureArray = (count) =>
    Array.from({ length: count }, () => ({ s: 1, dy: 0, rot: 0, z: 0, g: 0 }));

  const nearestIndexFromClientX = (letters, clientX) => {
    let best = -1;
    let bestDist = Infinity;
    letters.forEach((letter, index) => {
      const rect = letter.getBoundingClientRect();
      const center = rect.left + rect.width / 2;
      const distance = Math.abs(clientX - center);
      if (distance < bestDist) {
        bestDist = distance;
        best = index;
      }
    });
    return best;
  };

  const runTitleSystem = () => {
    let lines = Array.from(document.querySelectorAll("[data-title-split]"));
    if (!lines.length) {
      lines = Array.from(document.querySelectorAll(".pf-title__line"));
    }
    if (!lines.length) return;

    lines.forEach((line) => {
      if (line.dataset.pfSplit === "1") return;
      line.dataset.pfSplit = "1";

      const text = line.textContent || "";
      if (!text.length) return;
      const fragment = document.createDocumentFragment();
      const letters = [];
      let wordWrap = null;
      const flushWord = () => {
        if (!wordWrap) return;
        fragment.appendChild(wordWrap);
        wordWrap = null;
      };
      for (const char of text) {
        if (char === " ") {
          flushWord();
          fragment.appendChild(document.createTextNode(" "));
          continue;
        }
        if (!wordWrap) {
          wordWrap = document.createElement("span");
          wordWrap.className = "pf-title__word";
        }
        const span = document.createElement("span");
        span.className = "pf-title__letter";
        span.textContent = char;
        wordWrap.appendChild(span);
        letters.push(span);
      }
      flushWord();
      line.textContent = "";
      line.appendChild(fragment);

      const N = letters.length;
      if (!N) return;

      const state = ensureArray(N);
      const target = ensureArray(N);
      let rafId = 0;
      let inside = false;

      const computeTargets = (idx) => {
        const rect = line.getBoundingClientRect();
        const headroom = Math.max(0, rect.top);
        const safety = Math.max(0.86, Math.min(1, headroom / 90));
        const maxBoost = baseMaxBoost * safety;
        for (let j = 0; j < N; j += 1) {
          const distance = idx < 0 ? Infinity : Math.abs(j - idx);
          const boost = idx < 0 ? 0 : maxBoost * Math.exp(-distance * falloff);
          const scale = 1 + boost;
          const dy = idx < 0 ? 0 : verticalPull * Math.exp(-distance * 1.08) * (boost / Math.max(0.0001, maxBoost));
          const rot = idx < 0 ? 0 : (j < idx ? -1 : 1) * maxTilt * Math.exp(-distance * 0.85) * (j === idx ? 0 : 1);
          target[j].s = scale;
          target[j].dy = dy;
          target[j].rot = rot;
          target[j].z = 50 - (idx < 0 ? 0 : distance);
          target[j].g = idx < 0 ? 0 : Math.min(1, Math.max(0, boost / Math.max(0.0001, maxBoost)));
        }
      };

      const animate = () => {
        let moving = false;
        for (let j = 0; j < N; j += 1) {
          const st = state[j];
          const tg = target[j];
          st.s += (tg.s - st.s) * smoothing;
          st.dy += (tg.dy - st.dy) * smoothing;
          st.rot += (tg.rot - st.rot) * smoothing;
          st.z += (tg.z - st.z) * smoothing;
          st.g += (tg.g - st.g) * 0.28;
          const letter = letters[j];
          letter.style.setProperty("--scale", st.s.toFixed(3));
          letter.style.setProperty("--dy", `${st.dy.toFixed(2)}px`);
          letter.style.setProperty("--rot", `${st.rot.toFixed(2)}deg`);
          letter.style.setProperty("--z", `${st.z.toFixed(0)}`);
          letter.style.setProperty("--glow", st.g.toFixed(3));
          if (
            Math.abs(tg.s - st.s) > 0.002 ||
            Math.abs(tg.dy - st.dy) > 0.02 ||
            Math.abs(tg.rot - st.rot) > 0.02 ||
            Math.abs(tg.g - st.g) > 0.01
          ) {
            moving = true;
          }
        }
        if (moving || inside) {
          rafId = requestAnimationFrame(animate);
        } else {
          rafId = 0;
        }
      };

      const ensureAnim = () => {
        if (!rafId) {
          rafId = requestAnimationFrame(animate);
        }
      };

      line.addEventListener("pointerenter", () => {
        inside = true;
      });

      line.addEventListener("pointermove", (event) => {
        inside = true;
        const idx = nearestIndexFromClientX(letters, event.clientX);
        computeTargets(idx);
        ensureAnim();
      });

      line.addEventListener("pointerleave", () => {
        inside = false;
        computeTargets(-1);
        ensureAnim();
      });

      computeTargets(-1);
    });
  };

  const scheduleInitialRun = () => {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", runTitleSystem);
    } else {
      runTitleSystem();
    }
  };

  scheduleInitialRun();
  window.addEventListener("pfAboutSectionsMounted", runTitleSystem);
  window.addEventListener("pfMenuPartialsReady", runTitleSystem);
  window.addEventListener("pfRewardsPartialsReady", runTitleSystem);
})();
