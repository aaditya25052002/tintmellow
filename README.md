# Tintmellow

A lightweight Chrome extension for per-site dark mode, high contrast, warm reading, brightness and custom tints. Dark mode can follow the system theme or a local schedule.

![Tintmellow on a sample article](store/dark.png)

## Install locally

1. Open `chrome://extensions` and enable Developer mode.
2. Choose **Load unpacked** and select the `luma` directory in this repository.
3. Open a website and click Tintmellow. Use **Reset site** to clear that site's preferences.

The default shortcuts are **Alt+Shift+D** for dark mode and **Alt+Shift+H** for high contrast. Change them at `chrome://extensions/shortcuts`.

Chrome restricts extensions on internal pages and the Web Store. Page filters may affect colors in images or video.

## Development

The extension uses Manifest V3, JavaScript and CSS with no build step. Reload it in Chrome and refresh the test page after changes.

Run `node tests/tintmellow.cjs` and `node tests/edges.cjs` from the repository root with playwright-core and pngjs available and CHROMIUM_PATH set to your Chromium executable. The smoke test uses a simulated chat page.

Package a clean checkout with `(cd luma && zip ../tintmellow.zip *.js *.css *.html *.json *.png && zip -j ../tintmellow.zip ../LICENSE)`. Store assets, [listing notes](store/listing.md) and the [privacy policy](store/privacy.html) live separately in `store/`.

## License

Tintmellow is available under the [MIT License](LICENSE).
