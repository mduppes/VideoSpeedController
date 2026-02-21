document.addEventListener('DOMContentLoaded', () => {
  const speedInput = document.getElementById('speed');
  const saveBtn = document.getElementById('save');
  const statusEl = document.getElementById('status');
  const errorEl = document.getElementById('error');

  // Load current value
  chrome.storage.sync.get({ defaultSpeed: 1.5 }, (result) => {
    speedInput.value = result.defaultSpeed;
  });

  saveBtn.addEventListener('click', () => {
    const value = parseFloat(speedInput.value);
    errorEl.textContent = '';
    statusEl.textContent = '';

    if (isNaN(value) || value < 0.1 || value > 4.0) {
      errorEl.textContent = 'Speed must be between 0.1 and 4.0';
      return;
    }

    chrome.storage.sync.set({ defaultSpeed: value }, () => {
      statusEl.textContent = 'Saved!';
      setTimeout(() => { statusEl.textContent = ''; }, 1500);
    });
  });
});
