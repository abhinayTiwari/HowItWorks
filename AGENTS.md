# Working on How It Works

Read docs/DEVELOPMENT_INSTRUCTIONS.md, docs/PROGRESS.md and docs/ARCHITECTURE.md first. MASTER_SPEC.md is the product specification. Development instructions take precedence on verification timing.

- Prioritize a few complete, scientifically defensible lessons over broad placeholder content.
- Keep mathematical models in src/simulations and presentation in src/visualizations. Never invent measured data.
- Every lesson needs three explanation depths, sources, assumptions, model limits, safety context and reasoning checks.
- Keep all functionality browser-local and GitHub Pages compatible. Do not publish, create remote repositories or choose a license without owner authorization.
- Preserve reduced motion, keyboard access, pauses and text alternatives.
- Use original visual assets; the supplied video is a reference, not reusable product artwork.
- Test meaningful physics invariants and integration milestones. Do not introduce broad test infrastructure prematurely.
- Run npm run lint, npm test and npm run build before handoff. Use npm run test:e2e for completed UI milestones when Edge is available.
- Record exactly what was tested, limitations and next steps in docs/PROGRESS.md.
