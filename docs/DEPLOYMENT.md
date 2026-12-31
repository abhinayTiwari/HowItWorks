# Development and GitHub Pages

Requires Node.js 24 LTS and npm. From this directory run npm ci, then npm run dev. Vite prints the local address. Run npm run lint, npm test and npm run build before publishing. npm run preview serves the compiled dist directory.

## Owner setup

No repository has been created or published by this implementation. When ready, the owner should create or select a GitHub repository, commit the source and lockfile, and push to its main branch. Keep node_modules, local secrets and dist out of source control.

In repository Settings > Pages, select GitHub Actions as the source. The checked-in deploy workflow validates and builds before uploading dist and deploying to the github-pages environment. It runs on pushes to main or manual dispatch. Set environment protection rules if approval is desired.

The workflow uses contents:read for builds; only the deployment job receives pages:write and id-token:write. The separate CI workflow checks pull requests. It deliberately does not publish pull-request code.

## Verification

Open the returned Pages URL, select each lesson, reload a copied #/lesson/... URL, check a repository subpath, and confirm bookmark/progress persistence. Build assets are relative (base './'); no server fallback or Node runtime is needed.

A 404 on assets usually means the root index or generated assets were not uploaded together. A missing deployment can mean Pages is not enabled or the environment disallows the branch. On stale content, check the workflow run and refresh; no service worker is currently installed.

Official workflow reference: https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages
