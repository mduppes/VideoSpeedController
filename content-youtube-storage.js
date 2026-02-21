// Runs in the ISOLATED world — the only place chrome.storage is available.
// Bridges between chrome.storage and the MAIN world script via custom DOM events.
// Both worlds share the DOM event bus, so CustomEvents cross the world boundary.

chrome.storage.sync.get({ defaultSpeed: 1.5 }, ({ defaultSpeed }) => {
  // Main world script may already be listening by the time this async callback fires
  window.dispatchEvent(new CustomEvent('vsc:init', { detail: defaultSpeed }));
});

// Popup changed the setting — forward to the main world script
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'sync' && changes.defaultSpeed) {
    window.dispatchEvent(new CustomEvent('vsc:update', { detail: changes.defaultSpeed.newValue }));
  }
});

// Main world script detected a user-initiated speed change — persist it
window.addEventListener('vsc:save', (e) => {
  chrome.storage.sync.set({ defaultSpeed: e.detail });
});
