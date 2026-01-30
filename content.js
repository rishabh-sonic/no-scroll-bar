(function () {
  const ID = "no-scroll-bar-indicator";
  const PROGRESS_BAR_ID = "no-scroll-bar-progress-bar";
  const HIDE_STYLE_ID = "no-scroll-bar-hide-style";
  const VISIBLE_CLASS = "visible";
  const HIDE_DELAY_MS = 1500;
  const POSITION_CLASS_PREFIX = "position-";

  const HIDE_SCROLLBAR_CSS = [
    "* { scrollbar-width: none; -ms-overflow-style: none; }",
    "*::-webkit-scrollbar { display: none; }",
  ].join("\n");

  const DEFAULTS = {
    extensionEnabled: true,
    hideScrollbars: true,
    percentagePosition: "bottom-right",
    indicatorAlwaysVisible: false,
    showProgressBar: false,
    progressBarPosition: "top",
    progressBarColor: "",
    theme: "system",
    excludedSites: "",
  };

  let hideTimeout = null;
  let scrollListenerAttached = false;
  let currentSettings = { ...DEFAULTS };

  function isExcluded(url, excludedSites) {
    if (!excludedSites || typeof excludedSites !== "string") return false;
    const lines = excludedSites
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);
    const lower = url.toLowerCase();
    return lines.some((line) => line && lower.includes(line.toLowerCase()));
  }

  function getIndicator() {
    return document.getElementById(ID);
  }

  function getResolvedTheme() {
    const theme = currentSettings.theme || "system";
    if (theme === "system") {
      return window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";
    }
    return theme;
  }

  function ensureIndicator(position) {
    let el = getIndicator();
    if (!el) {
      el = document.createElement("div");
      el.id = ID;
      el.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
      document.body.appendChild(el);
    }
    const resolvedTheme = getResolvedTheme();
    el.className = POSITION_CLASS_PREFIX + position + " theme-" + resolvedTheme;
    return el;
  }

  function removeIndicator() {
    const el = getIndicator();
    if (el) el.remove();
  }

  function getProgressBar() {
    return document.getElementById(PROGRESS_BAR_ID);
  }

  function ensureProgressBar(position) {
    let el = getProgressBar();
    if (!el) {
      el = document.createElement("div");
      el.id = PROGRESS_BAR_ID;
      document.body.appendChild(el);
    }
    const resolvedTheme = getResolvedTheme();
    el.className = "position-" + position + " theme-" + resolvedTheme;
    return el;
  }

  function removeProgressBar() {
    const el = getProgressBar();
    if (el) el.remove();
  }

  function getScrollPercent() {
    const doc = document.documentElement;
    const scrollTop = window.scrollY ?? doc.scrollTop;
    const scrollHeight = doc.scrollHeight - doc.clientHeight;
    if (scrollHeight <= 0) return 0;
    return Math.min(100, Math.round((scrollTop / scrollHeight) * 100));
  }

  function getIndicatorText(percent) {
    return percent === 100 ? "💯 🎉" : percent + "%";
  }

  function updateIndicator(el, percent, alwaysVisible) {
    el.textContent = getIndicatorText(percent);
    el.classList.add(VISIBLE_CLASS);
    if (alwaysVisible) {
      el.style.opacity = "1";
    }
  }

  function scheduleHide(el, alwaysVisible) {
    if (alwaysVisible) return;
    if (hideTimeout) clearTimeout(hideTimeout);
    hideTimeout = setTimeout(() => {
      el.classList.remove(VISIBLE_CLASS);
      el.style.opacity = "";
      hideTimeout = null;
    }, HIDE_DELAY_MS);
  }

  function onScroll() {
    const percent = getScrollPercent();
    const { percentagePosition, indicatorAlwaysVisible, showProgressBar } =
      currentSettings;

    if (percentagePosition && percentagePosition !== "off") {
      const el = getIndicator();
      if (el) {
        updateIndicator(el, percent, indicatorAlwaysVisible);
        scheduleHide(el, indicatorAlwaysVisible);
      }
    }

    if (showProgressBar) {
      const bar = getProgressBar();
      if (bar) bar.style.width = percent + "%";
    }
  }

  function attachScrollListener() {
    if (scrollListenerAttached) return;
    scrollListenerAttached = true;
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  function detachScrollListener() {
    if (!scrollListenerAttached) return;
    scrollListenerAttached = false;
    window.removeEventListener("scroll", onScroll);
    if (hideTimeout) {
      clearTimeout(hideTimeout);
      hideTimeout = null;
    }
  }

  function injectScrollbarHide() {
    if (document.getElementById(HIDE_STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = HIDE_STYLE_ID;
    style.textContent = HIDE_SCROLLBAR_CSS;
    (document.head || document.documentElement).appendChild(style);
  }

  function removeScrollbarHide() {
    const el = document.getElementById(HIDE_STYLE_ID);
    if (el) el.remove();
  }

  function applySettings(settings) {
    currentSettings = { ...DEFAULTS, ...settings };
    const {
      extensionEnabled,
      hideScrollbars,
      percentagePosition,
      indicatorAlwaysVisible,
      showProgressBar,
      progressBarPosition,
      excludedSites,
    } = currentSettings;

    if (!extensionEnabled) {
      removeScrollbarHide();
      removeIndicator();
      removeProgressBar();
      detachScrollListener();
      return;
    }

    const url = window.location.href;
    if (isExcluded(url, excludedSites)) {
      removeScrollbarHide();
      removeIndicator();
      removeProgressBar();
      detachScrollListener();
      return;
    }

    if (hideScrollbars) {
      injectScrollbarHide();
    } else {
      removeScrollbarHide();
    }

    const hasIndicator = percentagePosition && percentagePosition !== "off";
    const hasBar = showProgressBar;

    if (hasIndicator) {
      ensureIndicator(percentagePosition);
      if (indicatorAlwaysVisible) {
        const el = getIndicator();
        if (el) {
          el.classList.add(VISIBLE_CLASS);
          el.style.opacity = "1";
          el.textContent = getIndicatorText(getScrollPercent());
        }
      }
    } else {
      removeIndicator();
    }

    if (hasBar) {
      ensureProgressBar(progressBarPosition);
      const bar = getProgressBar();
      if (bar) {
        bar.style.width = getScrollPercent() + "%";
        const color = (currentSettings.progressBarColor || "").trim();
        if (color) {
          bar.style.setProperty("background-color", color);
        } else {
          bar.style.removeProperty("background-color");
        }
      }
    } else {
      removeProgressBar();
    }

    if (hasIndicator || hasBar) {
      attachScrollListener();
    } else {
      detachScrollListener();
    }
  }

  function init() {
    if (!document.body) {
      document.addEventListener("DOMContentLoaded", init);
      return;
    }

    chrome.storage.sync.get(DEFAULTS, (data) => applySettings(data));

    chrome.storage.onChanged.addListener((changes, area) => {
      if (area !== "sync") return;
      chrome.storage.sync.get(DEFAULTS, (data) => applySettings(data));
    });
  }

  init();
})();
