# How It Works

An interactive field guide to everyday mechanisms. React, TypeScript, Vite, Tailwind, Motion and original SVG illustrations. Browser-only; no account, backend, analytics, remote runtime API or paid service.

**Live app:** https://abhinaytiwari.github.io/HowItWorks/

## Run

Use Node.js 24 LTS and npm.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite (normally http://127.0.0.1:5173).

```sh
npm run lint
npm test
npm run build
npm run preview
```

The production application is in `dist/`. Hash routes and relative asset URLs support GitHub Pages project paths and refreshable lesson links.

## This milestone

- Refrigerator, siphonic toilet and AC light-switch lessons with independent scientific models.
- Eight guided steps, three explanation depths, inspectable components, adjustable parameters and simulated faults.
- Predictions, two-question reasoning checks, bookmarks and browser-local progress.
- House cutaway with room discovery and conceptual water/electricity layers.
- Local search, light/dark appearance, reduced motion and optional local-device speech.
- Validated progress import/export and error handling.

This is a development preview. The content is source-checked, with independent expert review and broader release verification still pending. Numerical models are simplified and explicitly labeled.

Browser checks use Playwright with installed Microsoft Edge: `npm run test:e2e`. Change the channel in `playwright.config.ts` to test another installed browser. Captures are saved in `docs/screenshots/`.

See [progress](docs/PROGRESS.md), [architecture](docs/ARCHITECTURE.md), [authoring](docs/LESSON_AUTHORING.md) and [deployment](docs/DEPLOYMENT.md).
