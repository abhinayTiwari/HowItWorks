# Architecture

The application is a static React 19 / TypeScript application compiled by Vite. Tailwind v4 provides the CSS pipeline; explicit semantic CSS tokens define the visual system. HashRouter avoids server rewrite requirements. Vite base is './', so generated assets work beneath repository paths.

## Boundaries

- src/app: shell, navigation, route splitting and error boundary.
- src/content: versioned Zod lesson schema and authored content, relationships and local search.
- src/pages/Lesson.tsx: shared progression, predictions, quizzes, narration and playback UI.
- src/types.ts: visualization contract, shared by all domain renderers.
- src/visualizations: lazy-loaded, original SVG renderers with domain controls.
- src/simulations: pure physical models; UI components must not own governing equations.
- src/storage: React context and versioned, validated browser-local preferences.
- tests: schema/search/storage validation and focused physics tests.
- e2e: key browser journeys and representative screenshots.

The lesson player supplies step, focus, playing, speed, reduced-motion, label and flow flags. Each model owns its distinct parameters and state. They are intentionally not forced through one universal physics solver.

Progress and preferences live in localStorage under how-it-works:v1. No personal data leaves the browser. Imports are size-limited and validated before replacement. Missing/blocked storage falls back to memory and a visible notice. Unknown versions are rejected; no older version exists to migrate.

Playback speed is illustrative. The player suspends models on document visibility changes; renderers clean up animation resources. Speech is opt-in, uses an available local English device voice and cancels on lesson changes. All essential content is textual.

The broad curriculum remains in MASTER_SPEC. The development catalog contains only three functional lessons, visibly marked as a development preview; independent content review is pending. No remote services, accounts or 3D engine have been introduced.
