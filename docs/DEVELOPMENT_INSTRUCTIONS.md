# Development Execution Instructions

Review the existing repository, all relevant files under the `docs/`
directory, and the reference video provided in this project.

The reference video represents the visual quality, animation style,
educational experience, and level of engagement I want to achieve.

Understand the product vision, technical architecture, educational
philosophy, and design requirements before starting implementation.

Once you have sufficient context, proceed directly with development.

Do not spend excessive time or tokens summarizing documentation,
repeating requirements, generating implementation plans, or explaining
what you intend to build.

## 1. Development Priorities

Prioritize your efforts in the following order:

1. Functional application development
2. High-quality interactive scientific visualizations
3. Beautiful, meaningful animations
4. Educational clarity and scientific accuracy
5. User experience and visual design
6. Reusable architecture and components
7. Responsive layouts
8. Performance optimization
9. Comprehensive automated testing
10. Additional documentation

The primary objective during early development is to produce a
visually impressive, functional, runnable application as efficiently
as possible.

Spend the majority of your available tokens on actual implementation.

## 2. Token and Resource Efficiency

Use the available context window and token budget intelligently.

Avoid:

- Repeatedly reading files that have already been understood.
- Repeating the product requirements in your responses.
- Generating lengthy implementation plans.
- Writing excessive documentation during early development.
- Creating unnecessary abstractions.
- Premature optimization.
- Overengineering simple functionality.
- Writing extensive automated tests for unfinished features.
- Repeatedly running the entire test suite after minor changes.
- Excessive browser verification after every small modification.
- Repeatedly capturing screenshots of unchanged functionality.
- Unnecessary refactoring of working code.
- Verbose progress updates.
- Asking for confirmation on routine implementation decisions.

Read only the relevant files when additional context is required.

Batch related development tasks together before performing
verification.

Prefer concise communication and substantial implementation progress.

## 3. Testing and Verification Strategy

Follow a development-first, milestone-based testing approach.

During early development:

- Do not create comprehensive unit test suites.
- Do not create extensive integration tests.
- Do not create exhaustive end-to-end tests.
- Do not implement visual regression infrastructure.
- Do not spend significant time testing trivial components.
- Do not generate tests solely to increase code coverage.
- Do not repeatedly verify functionality that has not changed.

Perform lightweight checks at meaningful milestones:

- Ensure the application builds successfully.
- Ensure there are no blocking TypeScript or runtime errors.
- Verify essential navigation and interactions.
- Verify that the primary animations and simulations work.
- Check critical mathematical and scientific calculations.
- Visually inspect completed screens at representative viewport sizes.
- Fix obvious defects that prevent further development.

Scientific correctness must remain a priority throughout development.
Do not postpone verification of fundamental physical behavior or
publish misleading simulations.

Defer comprehensive testing, accessibility audits, performance
profiling, cross-browser compatibility testing, regression testing,
and extensive edge-case validation until the core application and
the relevant features are sufficiently developed.

Maintain a concise list of deferred verification tasks so they can
be completed together during the stabilization phase.

Do not confuse deferred testing with completed testing.

## 4. Technology and Deployment

Develop the application using:

- React
- TypeScript
- Vite
- Tailwind CSS
- SVG
- Motion
- Three.js where appropriate
- Other technologies specified in the project documentation when
  genuinely required

The application must be deployable as a static website through
GitHub Pages.

Use React and TypeScript as the maintainable development source.

Configure Vite to compile the application into production-ready
static HTML, CSS, JavaScript, images, audio and other required assets.

The expected production output should resemble:

dist/
├── index.html
├── assets/
├── images/
├── models/
└── audio/

Do not manually rewrite the React application into separate vanilla
HTML, CSS and JavaScript implementations.

Maintain a single source of truth.

The production application must:

- Run entirely inside the user's browser.
- Require no backend server.
- Require no Node.js runtime on the hosting platform.
- Require no paid services.
- Require no external AI API at runtime.
- Support GitHub Pages repository-relative paths.
- Support shareable lesson URLs.
- Handle page refreshes correctly.
- Work on mobile, tablet and desktop.
- Be accessible through a standard public URL.

Configure automated deployment using GitHub Actions.

The intended workflow is:

1. Develop locally using React and TypeScript.
2. Commit and push changes to GitHub.
3. GitHub Actions builds the application.
4. GitHub Pages publishes the generated static files.
5. Users access the application through a public website link.

Keep deployment simple and maintainable.

## 5. Implementation Quality

Do not compromise product quality to increase development speed.

Pay particular attention to:

- Beautiful technical illustrations.
- Detailed internal component visualization.
- Smooth, purposeful animations.
- Interactive cutaway diagrams.
- Physically meaningful movement.
- Accurate cause-and-effect relationships.
- Progressive visual explanations.
- Intuitive controls.
- Real-world educational examples.
- Common faults and failure mechanisms.
- Consistent design language.
- Reusable simulation components.
- High-quality mobile experiences.

Every important educational step should have a corresponding
meaningful visual explanation.

Avoid generic AI-generated interfaces, superficial educational
content, decorative animations, repetitive layouts, and placeholder
functionality.

The application should feel intentionally designed and carefully
engineered.

Use the reference video as a benchmark for visual storytelling
while developing an original and more interactive experience.

## 6. Development Scope

Build a multidisciplinary educational platform covering everyday
objects, systems, technologies and physical principles.

Do not restrict the architecture or implementation to electricity.

The platform should support:

- Household appliances
- Electricity
- Plumbing
- Water supply
- House construction
- Heating and cooling
- Mechanical systems
- Common household faults
- Consumer electronics
- Transportation
- Infrastructure
- Everyday physics
- Food science
- Computing
- Aviation and space
- Other subjects defined in the documentation

Prioritize reusable educational and visualization capabilities that
can support multiple subjects.

Develop a small number of exceptional, fully functional lessons
across different domains before expanding the content library.

Avoid spending most of the development budget on the homepage.

The interactive educational experience is the primary product.

## 7. Development Workflow

Work incrementally and maintain a runnable application throughout
development.

### 8. Preferred Technology Providers

Prioritize established organizations such as:

United States:
- Microsoft
- Google
- Apple
- Mozilla
- NVIDIA
- GitHub
- Amazon
- IBM
- Adobe
- Established US research institutions

Europe:
- Established European technology companies
- European research institutions
- Reputable European universities
- Verified European open-source organizations

Organization-level trust does not automatically approve every
individual package or its transitive dependencies.

### 9. Dependency Selection Priority

When selecting technologies, follow this order:

1. Native browser capabilities.
2. Trusted US-based libraries.
3. Trusted European-based libraries.
4. Verified open-source foundations meeting the requirements.
5. Other reputable alternatives requiring explicit approval.

Prefer mature, widely adopted, actively maintained technologies
with transparent governance and strong security histories.

Avoid obscure packages, unnecessary dependencies, abandoned
projects, suspicious publishers and packages with questionable
supply chain practices.

### 10. Restricted Geographic Origins

Do not introduce software, libraries, frameworks, packages, APIs,
services or assets that are owned, controlled, governed or
primarily maintained by organizations associated with:

- China
- Russia
- Iran
- North Korea
- Belarus
- Other jurisdictions officially designated as foreign
  adversaries by applicable US government authorities.

Restrictions also apply to:

- Subsidiaries controlled by restricted organizations.
- Companies ultimately owned by restricted parent companies.
- Organizations controlled by restricted foreign governments.
- Projects governed by restricted entities.
- Packages distributed through restricted infrastructure.
- Organizations subject to applicable US government sanctions
  or relevant technology restrictions.
- Dependencies with unverifiable or deliberately obscured
  organizational ownership.



Follow this general sequence:

### Stage 1 — Foundation

- Initialize or inspect the existing React project.
- Configure the required development environment.
- Establish the design system.
- Implement routing and application layout.
- Configure GitHub Pages compatibility.

### Stage 2 — Core Experience

- Develop the homepage.
- Develop subject exploration.
- Implement the reusable lesson player.
- Implement the animation and simulation framework.
- Develop interactive technical illustrations.
- Implement the first complete educational lesson.

### Stage 3 — Cross-Domain Expansion

Develop additional high-quality lessons across different subjects
to validate the flexibility of the architecture.

Prioritize:

1. Refrigerator and refrigeration cycle.
2. Toilet flushing and plumbing.
3. Electrical switches and household circuits.
4. Washing machine operation.
5. Household water supply.
6. House construction and internal systems.

### Stage 4 — Feature Expansion

- Interactive house exploration.
- Component inspection.
- Common fault simulations.
- Interactive experiments.
- Search and discovery.
- Learning progress.
- Bookmarks.
- Knowledge assessments.
- Narration and captions.

### Stage 5 — Stabilization

Once the core functionality is sufficiently developed, perform
consolidated verification:

- Automated tests.
- Integration tests.
- Scientific accuracy review.
- Visual quality review.
- Accessibility testing.
- Responsive layout testing.
- Cross-browser testing.
- Performance optimization.
- Security and dependency review.
- GitHub Pages deployment verification.

Resolve important issues before public release.

## 8. Continuity Across Development Sessions

Maintain a concise `docs/PROGRESS.md` file containing:

- Completed functionality.
- Current development stage.
- Important architectural decisions.
- Known limitations.
- Deferred testing and verification.
- Remaining development tasks.
- Exact next steps.

Update this file at meaningful milestones.

Do not generate lengthy development reports or duplicate information
already available in other documentation.

Future development sessions should be able to resume efficiently
without reanalyzing the entire repository.

If the available context is approaching its limit, preserve a
working implementation and record the remaining tasks before ending
the session.

## 9. Autonomy and Execution

Proceed independently with routine technical and implementation
decisions.

Use reasonable engineering judgment based on the project
documentation.

Do not repeatedly ask for approval to continue development.

Only request clarification when a decision materially affects the
product direction, introduces significant costs, creates an
irreversible change, or requires external authorization.

Continue implementing features as long as meaningful progress can
be made within the available development session.

Do not stop simply because a plan has been created or an initial
application scaffold is complete.

Keep progress updates short and focused on actual accomplishments.

## 10. Instruction Precedence

Where existing project documentation requires extensive testing,
repeated visual verification, exhaustive documentation or
comprehensive validation during every development step, follow the
development-first and milestone-based approach defined in this
instruction.

Preserve all original product requirements, educational standards,
scientific accuracy requirements and long-term quality objectives.

Only the timing and frequency of verification and documentation
are being adjusted.

## 11. Start Development

Review the relevant documentation and reference video now.

Then immediately begin implementing the application.

Do not respond with another lengthy development proposal.

I want actual development progress, working source code, beautiful
interactive animations, functional educational experiences and a
runnable application that can ultimately be deployed through
GitHub Pages.

Prioritize building over discussing, meaningful functionality over
boilerplate, and educational quality over feature count.