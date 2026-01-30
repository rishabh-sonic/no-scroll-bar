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
  applyPanelTheme(document.querySelector('.theme-group button.active')?.getAttribute('data-theme') || 'system');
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
excludedSitesEl.addEventListener('input', save);

load();
