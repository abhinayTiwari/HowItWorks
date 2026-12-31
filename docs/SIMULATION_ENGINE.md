# Simulation models

SimulationProps is the shared rendering contract. Models are domain-specific pure functions in src/simulations. The player owns navigation, play/pause, speed, label visibility, flow visibility and reduced-motion preference. Renderers own validated physical parameters and transient model state.

Use bounded, deterministic updates, fixed substeps when integration is needed, finite-value guards and disposal on unmount. Document how simulated time relates to real time. Pause updates when the page is hidden.

Tests should verify meaningful physical invariants, fault behavior, reset and numerical limits. Avoid encoding the implementation twice in tests. A symbolic diagram is not a validated engineering solver.

The current milestone restores lesson position and quiz state, not arbitrary in-flight experimental trajectories. Full experiment serialization and timeline seeking remain future work.
