chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    chrome.storage.sync.get({ defaultSpeed: 1.5 }, (result) => {
      chrome.storage.sync.set({ defaultSpeed: result.defaultSpeed });
    });
  }
});
