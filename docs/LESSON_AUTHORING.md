# Lesson authoring

Define content with lessonSchema in src/content/schema.ts. Each lesson has an ID, version, title/question, category/room, components, eight steps, three explanation depths, a prediction, two or more reasoning questions, verified sources, assumptions, limits, review status/date, safety context and related lesson IDs.

Steps connect explanation, caption and focus to a real visible process. Explain symbols, slowing/acceleration, units and what is conceptual. Do not describe symbolic dots as literal molecules or electrons. Use original prose and cite primary sources.

To add a new domain:
1. Write and verify a pure model under src/simulations.
2. Add its SVG renderer accepting SimulationProps.
3. Register its lazy import in pages/Lesson.tsx and extend the ID/schema/storage definitions deliberately.
4. Add lesson content and meaningful physics/relationship checks.
5. Inspect mobile and desktop interactions and document model limitations.

The current registry is intentionally finite and type-safe. Adding content with an existing physical model should reuse that model; new physics must receive a separate model. No executable code is imported from content or progress JSON.

Publication and review status are separate concepts. Do not describe pending expert review as completed. Do not add planned entries to the functioning lesson library.
