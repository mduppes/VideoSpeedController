// Runs in the MAIN world — has direct access to YouTube's player JS API.
// No chrome.* APIs here; storage is handled by content-youtube-storage.js.

(function () {
  window.__vscPlayerStarted = Date.now(); // diagnostic marker
  const ENFORCE_MS = 10000; // 10s gives YouTube's player time to fully settle
  let desiredSpeed = 1.5; // overwritten by vsc:init as soon as storage loads
  let enforcingUntil = 0;
  const listenedVideos = new WeakSet();

  // Storage script loaded the real speed — apply it
  window.addEventListener('vsc:init', (e) => {
    desiredSpeed = e.detail;
    enforcingUntil = Date.now() + ENFORCE_MS;
    applyToPlayer();
    waitForVideo(attachRateChangeListener);
  });

  // Popup changed the speed while tab is open
  window.addEventListener('vsc:update', (e) => {
    desiredSpeed = e.detail;
    enforcingUntil = Date.now() + ENFORCE_MS;
    applyToPlayer();
  });

  // YouTube SPA navigation: new video loaded
  document.addEventListener('yt-navigate-finish', () => {
    enforcingUntil = Date.now() + ENFORCE_MS;
    applyToPlayer();
    waitForVideo(attachRateChangeListener);
  });

  // Apply on initial inject (extension enabled while video already open)
  enforcingUntil = Date.now() + ENFORCE_MS;
  applyToPlayer();
  waitForVideo(attachRateChangeListener);

  function applyToPlayer(attempts) {
    attempts = attempts || 0;
    var player = document.getElementById('movie_player');
    if (player && typeof player.setPlaybackRate === 'function') {
      try { player.setPlaybackRate(desiredSpeed); } catch (e) { /* live stream */ }
    } else if (attempts < 20) {
      setTimeout(function () { applyToPlayer(attempts + 1); }, 100);
    }
  }

  function waitForVideo(callback, attempts) {
    attempts = attempts || 0;
    var video = document.querySelector('video');
    if (video) {
      callback(video);
    } else if (attempts < 20) {
      setTimeout(function () { waitForVideo(callback, attempts + 1); }, 50);
    }
  }

  function attachRateChangeListener(video) {
    if (listenedVideos.has(video)) return;
    listenedVideos.add(video);
    video.addEventListener('ratechange', function () {
      if (Date.now() < enforcingUntil) {
        // YouTube reset the speed during player init — re-enforce
        if (Math.abs(video.playbackRate - desiredSpeed) > 0.001) {
          applyToPlayer();
        }
      } else {
        // User changed speed via YouTube's own gear menu — save it
        desiredSpeed = video.playbackRate;
        window.dispatchEvent(new CustomEvent('vsc:save', { detail: desiredSpeed }));
      }
    });
  }
})();
