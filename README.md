# National Issues Android-ready PWA starter

This is the first working front-end build for National Issues. It reads public posts and categories from the existing WordPress.com site (site ID 203151799) through the public WordPress.com REST API.

## Features in this starter
- Latest posts and category filtering
- Featured images, headlines and summaries
- In-app article reader with a link to the original WordPress article
- Responsive Android-first layout
- PWA manifest, service worker and app icons

## Important deployment note
A Progressive Web App must be served over HTTPS from a host that allows these files (especially `manifest.webmanifest` and `sw.js`) at the app's root. WordPress.com free-plan sites generally do not allow uploading arbitrary root-level files or installing custom plugins. Therefore this starter should be hosted separately (for example, on GitHub Pages) while continuing to use WordPress as the content system.

## Install on Android
After the app is deployed to an HTTPS address, open that address in Chrome on Android, then use the browser menu and choose **Install app** or **Add to Home screen**.

## Next development steps
1. Deploy this folder to HTTPS hosting.
2. Test the WordPress API responses on the live host.
3. Add push notifications (requires a push service and notification permission).
4. Package as an APK only if a native Android package is later required.

No WordPress password or private API token is included in this project.
