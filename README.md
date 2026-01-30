# No Scroll Bar

A Chrome extension that hides all scrollbars on the page and shows scroll progress as a percentage in the bottom-right corner while you scroll.

## Features

- Hides scrollbars on the page (scrolling still works)
- Shows how much of the page you've scrolled (e.g. `42%`) in a corner of your choice
- Indicator appears while scrolling and fades out after ~1.5 seconds of no scroll
- **Options**: Toggle “hide scrollbars” on/off, and choose indicator position (Off, corners, edges, center), always-visible percentage, scroll progress bar, and excluded sites. **Excluded sites**: one URL or pattern per line. **Keyboard shortcuts**: Alt+Shift+H (toggle hide scrollbars), Alt+Shift+P (toggle indicator)

## Installation

1. Open Chrome and go to `chrome://extensions`
2. Turn on **Developer mode** (top right)
3. Click **Load unpacked**
4. Select the `no-scroll-bar` folder (this project folder)

The extension will run on all sites. To disable it, toggle it off on the extensions page or remove the unpacked extension.

**Settings:** Click the extension icon in the toolbar to open the popup and change settings there. You can also right-click the icon → **Options** for the same settings. Changes apply immediately.

## Files

- `manifest.json` – Extension config, content scripts, options page
- `styles.css` – Hides scrollbars and styles the progress indicator (positions)
- `content.js` – Reads settings, excluded check, applies hide/indicator/bar, updates on scroll
- `background.js` – Handles keyboard shortcuts (toggle hide scrollbars, toggle indicator)
- `options.html` / `options.js` – Settings UI (same as popup)

## Ideas for improvement

- **Custom indicator style** – Let users pick font size, opacity, or a minimal vs badge style (e.g. don’t run on chrome:// or specific domains) via an “Excluded sites” list in options.
- **Custom indicator style** – Let users pick font size, opacity, or a “minimal” vs “badge” style in the popup.
- **Keyboard shortcut** – Toggle “hide scrollbars” or “indicator on/off” with a shortcut (e.g. via `commands` in the manifest).
- **Per-tab override** – Context menu: “Don’t hide scrollbars on this site” or “Hide scrollbars on this site only” for the current tab.
- **Sync / export** – Settings already use `chrome.storage.sync`; optional export/import of settings for backup.
- **Accessibility** – Respect “Reduce motion” (`prefers-reduced-motion`) for the indicator (e.g. no fade, or simpler animation).
