(function () {
  "use strict";

  const VIDEO_SELECTOR = "[data-scroll-video]";

  const initHeroVideo = () => {
    const video = document.querySelector(VIDEO_SELECTOR);
    if (!video) {
      return;
    }

    video.loop = true;
    video.muted = true;
    video.playsInline = true;

    const playSafely = () => {
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {});
      }
    };

    const resetAndPlay = () => {
      video.currentTime = 0;
      playSafely();
    };

    if (video.readyState >= 2) {
      resetAndPlay();
    } else {
      video.addEventListener("loadedmetadata", resetAndPlay, { once: true });
    }

    video.addEventListener("canplay", playSafely);
  };

  const runWhenReady = (callback) => {
    let triggered = false;

    const run = () => {
      if (triggered) {
        return;
      }
      triggered = true;
      window.removeEventListener("pfMenuPartialsReady", run);
      callback();
    };

    window.addEventListener("pfMenuPartialsReady", run);
    if (window.pfMenuPartialsReady) {
      window.pfMenuPartialsReady.then(run).catch(() => {});
    }
  };

  runWhenReady(initHeroVideo);
})();
