# Tintmellow 1.2.0 submission notes

Upload tintmellow.zip only. Keep this folder separate. Suggested category is Accessibility, language English, distribution free. Start unlisted for a link-based test or choose Public for search visibility. Verify the publisher contact before submitting.

## Store description

Make a bright article darker, turn up contrast on a dashboard, or give a favorite reading site a warmer tint. Tintmellow remembers your choices separately for each site.

Open the extension on a website and switch on Dark mode or High contrast. Use them together or independently. Adjust brightness from 50% to 120%, turn on Warm reading, or open Timing & color to choose a tint and its intensity.

Dark mode can follow your system or switch on and off at local times you choose. Toggling dark mode manually returns that site to manual control. Reset site clears its saved preferences and restores the original appearance.

Default shortcuts
- Alt + Shift + D toggles dark mode.
- Alt + Shift + H toggles high contrast.

Change shortcuts at chrome://extensions/shortcuts if they conflict with another extension.

Settings stay in this Chrome profile. No sign-in, ads or analytics. Chrome restricts extensions on internal pages and the Chrome Web Store. Filters can change how images and videos look, and some websites already have a dark theme.

## Assets

Use icon.png, then dark.png, contrast.png and reading.png in that order. The screenshots pair actual popup captures with an example article rendered with each setting. promo.png is the optional small promotional tile.

## Single purpose

Customize the visual appearance of web pages for reading, with display preferences saved separately for each site.

## Permission explanations

### storage

Save each customized hostname and its display settings locally so they can be restored on the next visit. Reset site removes that entry.

### scripting

Check whether the display script is present and inject the bundled CSS and JavaScript when the user opens the popup or uses a shortcut on an already-open tab that predates installation.

### HTTP and HTTPS host access

Users can customize any supported site. The content script checks the hostname for saved settings and reapplies them on navigation without requiring a click each time. It examines page styling to detect an existing dark theme. Hostnames and page information stay on the device.

### Remote code

No. Scripts and styles are bundled with the extension.

## Data handling checklist for the publisher

Publish privacy.html at a public HTTPS URL and enter that URL in the dashboard. Review the live definitions for Web history (site hostnames and active tab URL) and Website content (page styling and layout). Disclose local processing even though no data is transmitted. No analytics, sales, advertising, external processing or unrelated use. Review the dashboard certifications before accepting them.

## Reviewer test instructions

No account or payment is needed. Open https://example.com/ and toggle dark mode, then high contrast. Refresh to verify persistence. Try Warm reading, change brightness and open Timing & color to adjust the tint. Reset site to restore the page. Chrome internal pages and the store itself are restricted.
