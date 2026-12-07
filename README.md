# National Issues — redesigned PWA

This package replaces the current front-end files while preserving the existing WordPress.com public REST API connection (site ID 203151799).

## Included
- Modern National Issues emblem and app icons
- WordPress latest stories, categories, featured images and article reader
- Headline/excerpt/category search across stories currently loaded
- Light/dark mode preference
- Share via Android share sheet (WhatsApp/Facebook can appear in the share sheet); WhatsApp fallback
- About and Contact sections
- PWA manifest and service worker

## Deployment
Upload the contents of this folder to the root of the existing `main` branch on GitHub. Keep the `icons` folder structure. Then allow GitHub Pages to redeploy.

## Notes
Push notifications are not enabled in this package. Reliable web push requires a push service, server-side subscription handling, and user permission. This can be added as a separate stage.
