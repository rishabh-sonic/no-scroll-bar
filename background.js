chrome.commands.onCommand.addListener((command) => {
  const DEFAULTS = {
    hideScrollbars: true,
    percentagePosition: 'bottom-right',
    indicatorAlwaysVisible: false,
    showProgressBar: false,
    progressBarPosition: 'top',
    excludedSites: ''
  };

  if (command === 'toggle-hide-scrollbars') {
    chrome.storage.sync.get(DEFAULTS, (data) => {
      chrome.storage.sync.set({ hideScrollbars: !data.hideScrollbars });
    });
  } else if (command === 'toggle-indicator') {
    chrome.storage.sync.get(DEFAULTS, (data) => {
      const next = data.percentagePosition === 'off' ? 'bottom-right' : 'off';
      chrome.storage.sync.set({ percentagePosition: next });
    });
  }
});
