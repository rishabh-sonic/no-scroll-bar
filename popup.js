const DEFAULTS = {
  extensionEnabled: true,
  hideScrollbars: true,
  percentagePosition: 'bottom-right',
  indicatorAlwaysVisible: false,
  showProgressBar: false,
  progressBarPosition: 'top',
  progressBarColor: '',
  theme: 'system',
  excludedSites: ''
};

const DEFAULT_PROGRESS_BAR_COLOR = '#3b82f6';

const extensionEnabledEl = document.getElementById('extensionEnabled');
const extensionEnabledToggleEl = document.getElementById('extensionEnabledToggle');
const hideScrollbarsEl = document.getElementById('hideScrollbars');
const percentagePositionEl = document.getElementById('percentagePosition');
const indicatorAlwaysVisibleEl = document.getElementById('indicatorAlwaysVisible');
const showProgressBarEl = document.getElementById('showProgressBar');
const progressBarPositionEl = document.getElementById('progressBarPosition');
const progressBarColorEl = document.getElementById('progressBarColor');
const progressBarColorDefaultEl = document.getElementById('progressBarColorDefault');
const themeButtons = document.querySelectorAll('.theme-group button[data-theme]');
const excludedSitesEl = document.getElementById('excludedSites');
const alertRibbonEl = document.getElementById('alertRibbon');

function updateToggleLabel() {
  extensionEnabledToggleEl.title = extensionEnabledEl.checked ? 'Disable extension' : 'Enable extension';
  extensionEnabledToggleEl.classList.toggle('on', extensionEnabledEl.checked);
}

function applyPanelTheme(theme) {
  const root = document.documentElement;
  if (theme === 'system') {
    root.removeAttribute('data-theme');
  } else {
    root.setAttribute('data-theme', theme);
  }
}

function isUrlExcluded(url, excludedSites) {
  if (!url || !excludedSites || typeof excludedSites !== 'string') return false;
  const lines = excludedSites.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
  const lower = url.toLowerCase();
  return lines.some((line) => line && lower.includes(line.toLowerCase()));
}

function getBaseUrl(url) {
  try {
    const u = new URL(url);
    return u.hostname;
  } catch {
    return '';
  }
}

function updateRibbon(tabUrl, excludedSites) {
  if (!alertRibbonEl) return;
  if (!tabUrl || tabUrl.startsWith('chrome://') || tabUrl.startsWith('chrome-extension://')) {
    alertRibbonEl.classList.remove('visible');
    return;
  }
  const excluded = isUrlExcluded(tabUrl, excludedSites);
  alertRibbonEl.classList.add('visible');
  alertRibbonEl.classList.remove('alert-ribbon--excluded', 'alert-ribbon--not-excluded');
  if (excluded) {
    alertRibbonEl.classList.add('alert-ribbon--excluded');
    alertRibbonEl.textContent = 'This site is excluded';
    alertRibbonEl.removeAttribute('tabIndex');
    alertRibbonEl.onclick = null;
  } else {
    alertRibbonEl.classList.add('alert-ribbon--not-excluded');
    alertRibbonEl.textContent = 'Click to exclude this site';
    alertRibbonEl.setAttribute('tabIndex', '0');
    alertRibbonEl.setAttribute('role', 'button');
    const baseUrl = getBaseUrl(tabUrl);
    alertRibbonEl.onclick = () => {
      if (!baseUrl) return;
      const current = excludedSitesEl.value.trim();
      const newValue = current ? current + '\n' + baseUrl : baseUrl;
      excludedSitesEl.value = newValue;
      excludedSitesEl.dispatchEvent(new Event('input', { bubbles: true }));
      updateRibbon(tabUrl, newValue);
    };
  }
}

function load() {
  chrome.storage.sync.get(DEFAULTS, (data) => {
    extensionEnabledEl.checked = data.extensionEnabled !== false;
    updateToggleLabel();
    hideScrollbarsEl.checked = data.hideScrollbars;
    percentagePositionEl.value = data.percentagePosition;
    indicatorAlwaysVisibleEl.checked = data.indicatorAlwaysVisible;
    showProgressBarEl.checked = data.showProgressBar;
    progressBarPositionEl.value = data.progressBarPosition;
    if (data.progressBarColor) {
      progressBarColorEl.value = data.progressBarColor;
      progressBarColorEl.dataset.custom = '1';
    } else {
      progressBarColorEl.value = DEFAULT_PROGRESS_BAR_COLOR;
      delete progressBarColorEl.dataset.custom;
    }
    const theme = data.theme || 'system';
    themeButtons.forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-theme') === theme);
    });
    applyPanelTheme(theme);
    excludedSitesEl.value = data.excludedSites || '';
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const tab = tabs && tabs[0];
      updateRibbon(tab ? tab.url : null, data.excludedSites || '');
    });
  });
}

function save() {
  updateToggleLabel();
  const progressBarColor = progressBarColorEl.dataset.custom === '1' ? progressBarColorEl.value : '';
  chrome.storage.sync.set({
    extensionEnabled: extensionEnabledEl.checked,
    hideScrollbars: hideScrollbarsEl.checked,
    percentagePosition: percentagePositionEl.value,
    indicatorAlwaysVisible: indicatorAlwaysVisibleEl.checked,
    showProgressBar: showProgressBarEl.checked,
    progressBarPosition: progressBarPositionEl.value,
    progressBarColor: progressBarColor,
    theme: document.querySelector('.theme-group button.active')?.getAttribute('data-theme') || 'system',
    excludedSites: excludedSitesEl.value.trim()
  });
  const theme = document.querySelector('.theme-group button.active')?.getAttribute('data-theme') || 'system';
  applyPanelTheme(theme);
}

progressBarColorEl.addEventListener('input', () => {
  progressBarColorEl.dataset.custom = '1';
  save();
});
progressBarColorDefaultEl.addEventListener('click', () => {
  progressBarColorEl.value = DEFAULT_PROGRESS_BAR_COLOR;
  delete progressBarColorEl.dataset.custom;
  save();
});

themeButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    themeButtons.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    const theme = btn.getAttribute('data-theme');
    chrome.storage.sync.set({ theme });
    applyPanelTheme(theme);
  });
});

extensionEnabledEl.addEventListener('change', save);
hideScrollbarsEl.addEventListener('change', save);
percentagePositionEl.addEventListener('change', save);
indicatorAlwaysVisibleEl.addEventListener('change', save);
showProgressBarEl.addEventListener('change', save);
progressBarPositionEl.addEventListener('change', save);
excludedSitesEl.addEventListener('input', () => {
  save();
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const tab = tabs && tabs[0];
    if (tab) updateRibbon(tab.url, excludedSitesEl.value);
  });
});

load();
