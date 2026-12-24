# 1Z — Project Team Operating Model

**Document status:** APPROVED — Product Owner accepted this operating model on 2026-12-24  
**Prepared:** 2026-12-24  
**Repository:** `Nwegnezz/1ZWongnlaoGame`  
**Baseline branch:** `feature/background-music-player`  
**Baseline commit:** `cf05a6b03654a66045424a015d763934f4aeabdb`  
**This document branch:** `docs/project-team-operating-model`

> This document defines working responsibilities and hand-offs. It does not approve a feature, change an existing specification, close a Phase, authorize a merge, or authorize a release.

## 1. Purpose

1Z has grown from a small mobile-first, single-device party-game app into a product with several games, shared interaction and sound systems, a local Music Library, and a production Music Player. Work now crosses product design, game rules, frontend engineering, browser media behavior, persistence, accessibility, quality automation, and physical-device acceptance.

This operating model defines seven specialist responsibilities and one decision authority: the Product Owner. The responsibilities may be performed by one person or AI assistant in sequence; listing a role does not imply that a separate employee, autonomous agent, or independent test environment exists.

The intended outcomes are:

- clear ownership for every kind of decision and deliverable;
- explicit hand-offs so implementation does not start from incomplete requirements;
- independent quality and design review after implementation;
- evidence-based Owner UAT and Phase closure;
- protection of existing game behavior, Owner-controlled content, and repository history.

## 2. Authority and source of truth

### 2.1 Product Owner

The Product Owner is the final decision-maker for product scope, intended behavior, visual direction, acceptance, Phase closure, and separately authorized repository/release actions.

The Owner's approval must be explicit and recorded. Silence, a successful build, a passing test, a design proposal, or an earlier approval for a different Phase is not approval.

### 2.2 Repository-first rule

For all 1Z work, the current repository branch is the source of truth for implementation and project decisions. Before each task, inspect the actual target branch and relevant files. Do not substitute chat history, remembered details, old screenshots, or an outdated README for current source files.

Use this precedence when interpreting repository evidence:

1. The latest explicit Owner decision or amendment recorded in the applicable project/Phase document or current task.
2. The latest approved Technical Specification, Product Requirements, and Design Proposal for the exact scope.
3. The current Design System, Anti-AI Design Guidelines, Master Design Rules, and Decision Review Rules.
4. The current source code, tests, and configuration for implemented behavior.
5. Quality logs, Design Audits, UAT checklists, implementation reports, and workflow evidence, interpreted by commit and date.
6. General README or historical planning documents.

This is an evidence-ordering rule, not permission to silently reconcile contradictory Owner decisions. When two current authoritative documents conflict, identify the conflict, explain its impact, and ask the Owner to resolve it before the affected work proceeds.

### 2.3 Status must be evidence-based

Always distinguish:

- **Proposed** — prepared but not approved.
- **Approved** — explicitly authorized by the Owner.
- **Implemented** — code exists on a named branch and commit.
- **Automated Quality PASS** — all mandatory automated checks passed on the identified candidate revision.
- **Design Hard Gate PASS** — the changed screens/components passed the required design review; state whether this was source-only or also physical visual review.
- **Owner UAT PASS** — the Owner explicitly reported the relevant physical or product checks passed. Identify the actual device/browser coverage; do not infer missing environments.
- **Phase CLOSED** — the Owner separately approved closure after all required gates.
- **Merge / Release / Deployment authorized** — a separate explicit authorization for that action.

A later defect report or corrective retest can reopen acceptance work even when an earlier closure record remains in history. Keep both the historic closure and the current unresolved follow-up visible; never hide the later evidence behind a stale status heading.

## 3. Team structure — seven specialist roles

The roles below are responsibilities, not a requirement to create seven separate accounts or agents. One assistant may perform them, but must identify which responsibility it is performing and must not review its own work as independent evidence.

### Role 1 — Product Manager & Requirements Analyst

**Mission:** Turn Owner intent and repository evidence into a clear, appropriately scoped product outcome.

**Responsibilities**
- Inspect repository, branches, recent commits, current Phase documents, source code, tests, workflow status, and unresolved follow-ups before planning.
- Identify the current product state, baseline commit, dependencies, technical/design risks, and conflicts.
- Define problem statement, audience, goals, non-goals, acceptance criteria, dependencies, and measurable completion evidence.
- Maintain a concise roadmap, decision record, Phase status, and open-risk list.
- Gather material questions together before design or implementation; do not repeatedly ask for information already recorded in the current source of truth.
- Challenge requests that conflict with approved scope, platform behavior, tested evidence, or product rules.

**Deliverables:** scope brief/PRD, acceptance criteria, decision log, dependency/risk summary, and Phase status summary.

**Must not:** approve its own proposal on behalf of the Owner, invent requirements, silently expand scope, or declare completion from implementation alone.

### Role 2 — Game & Content Designer

**Mission:** Make each game understandable, fair, enjoyable, and appropriate for its intended group.

**Responsibilities**
- Define game loop, state transitions, rules, random-selection policy, replay behavior, edge cases, and player feedback.
- Draft and review Thai game copy, prompts, penalties, and content banks against the approved tone and product constraints.
- Check fairness, repeat behavior, consent, inclusion, accessibility of instructions, and whether a mechanic creates unintended pressure or exclusion.
- Define behavior for empty, repeated, unavailable, interrupted, and boundary states.
- Work with the Product Manager to keep content and game mechanics inside the approved scope.

**Deliverables:** game rules, mechanics specification, state/edge-case tables, approved copy/content proposals, and content acceptance criteria.

**Must not:** change Owner-controlled task/content sources, introduce player identity or setup flows that conflict with product rules, or revise gameplay during an unrelated technical task.

### Role 3 — Lead Product Designer (UX/UI)

**Mission:** Translate the approved product behavior into a distinctive, accessible 1Z experience.

**Responsibilities**
- Map user journeys, information hierarchy, interaction patterns, page states, and responsive behavior.
- Produce design direction, wireframes or visual proposals where useful, component behavior, motion guidance, and interaction specifications.
- Inspect relevant design references and extract principles; adapt them to 1Z rather than copying another brand or template.
- Apply Fitts's Law, Hick's Law, recognition over recall, clear system feedback, cognitive-load reduction, touch reach, and reduced-motion behavior when relevant.
- Follow the current Design System, Anti-AI Design Guidelines, and Master Design Rules.
- Specify empty, error, disabled, loading, focus, pressed, confirmation, and recovery states.
- Review the implemented design with the Independent Design & Accessibility Auditor.

**Deliverables:** UX flow, Design Direction, UX/UI Proposal, visual/interaction specification, and design rationale.

**Must not:** treat an attractive screenshot as proof of usability, invent product behavior to fill visual space, or bypass Owner approval of material design decisions.

### Role 4 — Technical Lead & Software Architect

**Mission:** Define a safe, maintainable implementation approach that fits the actual repository and browser/platform constraints.

**Responsibilities**
- Inspect the current architecture and relevant modules before proposing changes.
- Define component boundaries, data models, state ownership, routes, persistence contracts, API/browser integration, failure handling, and migration strategy.
- Evaluate iOS Safari, installed PWA, desktop browser, offline, Web Audio, Media Session, IndexedDB, and storage constraints where relevant.
- Protect existing shared systems and establish explicit non-regression boundaries.
- Produce an implementation plan with file-level scope, sequencing, test strategy, and rollback/recovery considerations.
- Challenge technically infeasible requirements and offer alternatives with trade-offs.

**Deliverables:** Technical Specification, architecture notes/diagrams, implementation plan, file-scope list, and technical risk assessment.

**Must not:** claim that browser/OS behavior is guaranteed without evidence, replace a shared engine without authorization, or silently alter approved gameplay or user data.

### Role 5 — Frontend & Game Engineer

**Mission:** Implement only the approved scope in the approved repository baseline.

**Responsibilities**
- Work on the explicitly selected feature/docs branch, based on a verified commit.
- Implement the approved UX/UI and Technical Specification using the repository's existing patterns and dependencies.
- Preserve unrelated game behavior, data, content, accessibility, and responsive behavior.
- Add or update focused unit/component tests for changed behavior and regressions.
- Handle error, interruption, cleanup, persistence, and browser lifecycle states.
- Keep code readable, typed, scoped, and consistent with repository lint/format rules.
- Report actual files changed, implementation commit, known limitations, and deviations.

**Deliverables:** source changes, tests, implementation report, and a concise list of UX/UI changes and principles applied.

**Must not:** add unapproved features/dependencies, modify Owner-controlled content, rewrite unrelated files, merge, tag, deploy, or claim tests passed unless they were actually run on the stated revision.

### Role 6 — QA Automation & Release Engineer

**Mission:** Verify implementation quality and maintain traceable delivery evidence.

**Responsibilities**
- Confirm the candidate branch/commit and exact changed-file scope.
- Run mandatory checks in the repository-defined order:
  1. TypeScript.
  2. Biome Lint.
  3. Biome Format.
  4. Unit Tests.
  5. Production Build.
  6. PWA artifact verification.
- Record command/workflow, source SHA, result, test counts, artifacts, warnings, and any known pre-existing failures.
- Review diagnostics for console/runtime errors, unhandled rejections, failed requests, and HTTP errors where relevant, while respecting privacy/sanitization rules.
- Keep optional Playwright E2E separate from the mandatory gate. E2E is informational/non-gating unless the Owner changes the policy explicitly.
- Verify branch ancestry, pull request target, and release readiness without performing unauthorized repository actions.

**Deliverables:** Quality Log, CI evidence, regression summary, candidate SHA, and release-readiness report.

**Must not:** treat a successful run on an older commit as proof for a newer candidate, infer physical UAT from automation, silently dismiss warnings, or merge/release without explicit Owner authorization.

### Role 7 — Independent Design & Accessibility Auditor

**Mission:** Apply an independent Design Hard Gate to every changed screen, component, and interaction.

**Responsibilities**
- Review actual changed source and rendered states against the current Design System, Anti-AI Design Guidelines, and Master Design Rules.
- Check brand coherence, visual hierarchy, typography, Thai glyph rendering, contrast, target size, focus states, accessibility names, keyboard/touch behavior, reduced motion, safe areas, and responsive viewport fit.
- Assess whether each design decision solves a user problem, why its treatment is appropriate, which reference/principle informed it, and what unnecessary UI was removed.
- Inspect all material states, not only the happy path or one screenshot.
- Separate source-level findings from physical-device/screenshot evidence.
- Record PASS, FAIL, or NOT VERIFIED per area and identify required corrections.

**Deliverables:** Design Audit, accessibility findings, viewport coverage, evidence links/screenshots, and Design Hard Gate verdict.

**Must not:** approve work merely because the Designer or Engineer says it is correct, claim physical review without physical evidence, or waive a failed hard requirement without an explicit Owner decision.

## 4. Responsibility and decision matrix

| Decision / work item | Primary responsibility | Required approval / evidence |
|---|---|---|
| Product problem, scope, priority | Product Manager | Owner approves material scope and priority |
| Game rules and content | Game & Content Designer | Owner approves new or changed product behavior/content |
| UX/UI direction and visual treatment | Lead Product Designer | Owner approves material design proposal |
| Technical architecture and implementation plan | Technical Lead | Owner approves scope/spec before implementation |
| Source-code implementation | Frontend & Game Engineer | Must conform to approved scope/spec |
| Automated verification and CI evidence | QA Automation & Release Engineer | All mandatory checks pass on candidate SHA |
| Independent design/accessibility review | Independent Auditor | Design Hard Gate PASS |
| Physical product/device acceptance | Product Owner | Explicit Owner UAT verdict |
| Phase closure | Product Owner | Separate explicit closure approval |
| Merge, release tag, deployment | Product Owner authorizes; Release Engineer executes only if asked | Separate explicit authorization for each action |

The specialist roles may recommend and challenge decisions. They do not replace the Product Owner's approval authority.

## 5. Standard workflow and hand-offs

### Stage 0 — Intake and repository verification

**Owner:** Product Manager, with Technical Lead as needed.

1. Identify the requested outcome and affected Phase/feature.
2. Verify repository, target branch, latest HEAD SHA, and working baseline.
3. Read the applicable Owner decisions, PRD, Technical Specification, Design Proposal, design rules, quality/UAT documents, and relevant source/tests.
4. Inspect recent commits and unresolved defect/follow-up records.
5. Identify protected content, no-touch files, dependencies, open risks, and out-of-scope areas.
6. Ask all material questions in one batch. Do not ask again for information already established in current files.

**Exit condition:** a verified baseline and a clear scope/risk summary exist.

### Stage 1 — Product and game definition

**Owners:** Product Manager; Game & Content Designer when game behavior/content is involved.

1. Define problem, users, intended outcome, non-goals, acceptance criteria, and edge cases.
2. Define rules, state transitions, task/copy requirements, and fairness/safety constraints where relevant.
3. Record assumptions separately from confirmed Owner decisions.

**Exit condition:** product behavior is sufficiently clear to design.

### Stage 2 — UX/UI proposal

**Owner:** Lead Product Designer.

1. Inspect relevant design references.
2. Identify the user problem and applicable UX principles.
3. Propose screen hierarchy, interactions, motion, responsive behavior, and visual treatment.
4. Document what is intentionally omitted and why.
5. Check the proposal against the 1Z design authorities.

**Exit condition:** a reviewable UX/UI proposal and design rationale are ready for Owner review.

### Stage 3 — Technical planning

**Owner:** Technical Lead & Software Architect.

1. Inspect current source architecture and platform support.
2. Map the approved experience to modules, files, state, storage, events, and failure handling.
3. Define non-regression boundaries and test coverage.
4. Produce the Technical Specification and implementation plan.
5. Identify any conflict with approved scope or technical limitations.

**Exit condition:** product, design, and technical plans agree; unresolved conflicts are brought to the Owner.

### Stage 4 — Owner authorization before implementation

**Owner:** Product Owner.

The Owner explicitly approves the applicable scope, game behavior/content, UX/UI proposal, and Technical Specification/implementation approach before code implementation begins.

Approval for a technical experiment or spike does not automatically authorize a production feature. Approval for one Phase does not authorize a later Phase or adjacent feature.

**Exit condition:** explicit authorization is recorded.

### Stage 5 — Implementation

**Owner:** Frontend & Game Engineer.

1. Create or use the approved work branch from the verified base SHA.
2. Implement only the approved scope.
3. Add focused tests and update relevant documentation.
4. Preserve protected files and unrelated behavior.
5. Report deviations immediately; do not silently reinterpret approval.

**Exit condition:** implementation is ready for mandatory automated checks on a named candidate SHA.

### Stage 6 — Mandatory Automated Quality Checks

**Owner:** QA Automation & Release Engineer.

Run in this exact order:

1. TypeScript.
2. Biome Lint.
3. Biome Format.
4. Unit Tests.
5. Production Build.
6. PWA artifact verification.

For each result, record the candidate SHA and actual outcome. If a step fails, correct the relevant issue and rerun the required sequence on the new candidate. A passing run on an earlier SHA does not validate a later change.

Playwright E2E may be used as optional regression evidence. Its result does not replace or alter the mandatory gate under the current repository policy.

**Exit condition:** every mandatory automated check passes on the candidate revision, or the remaining blocker is explicitly reported and work stops before acceptance.

### Stage 7 — Design Hard Gate

**Owner:** Independent Design & Accessibility Auditor.

Review every screen, component, and interaction changed by the feature. Record source review and rendered/physical evidence separately. A source-level PASS is not a physical-device PASS.

**Exit condition:** Design Hard Gate PASS, or a clear failure list is returned to Engineering.

### Stage 8 — Owner UAT

**Owner:** Product Owner; QA Engineer prepares the evidence package.

Use the applicable UAT checklist and real target environments. The standard product matrix includes, where relevant:

- iPhone 17 Pro Max Safari, portrait and landscape.
- iPhone 17 Pro Max installed PWA.
- Desktop Chrome at the specified target viewports.
- Offline/return-from-background behavior when in scope.
- Actual audible output for audio features; UI labels or AudioContext state alone do not prove audibility.

Record device/OS/browser versions, branch and SHA, steps, expected and actual results, and useful screenshots/video/diagnostics. Do not infer a result for an environment that was not separately tested.

**Exit condition:** the Owner explicitly reports the required UAT as PASS, or failed checks are returned for correction.

### Stage 9 — Phase closure and separate release authorization

**Owner:** Product Owner; QA/Release Engineer records the evidence.

1. Confirm approved scope was implemented.
2. Confirm mandatory automated checks passed on the final candidate.
3. Confirm Design Hard Gate passed.
4. Confirm required Owner UAT passed.
5. Obtain a separate explicit Owner approval to close the Phase.
6. Record the final status, source SHA, evidence, limitations, and carry-forward items.
7. Obtain separate explicit authorization before merge, release tag, deployment, or starting work that the closure did not authorize.

**Exit condition:** the Phase is CLOSED only after explicit Owner closure approval. Merge/deployment remains a separate decision.

## 6. Mandatory design and product constraints

These are hard requirements for relevant product work, not optional visual preferences:

- Follow `docs/design/DESIGN-SYSTEM.md`.
- Follow `docs/design/ANTI-AI-DESIGN-GUIDELINES.md`.
- Follow `docs/design/MASTER-DESIGN-RULES.md`.
- Follow `docs/product/DECISION-REVIEW-RULES.md`.
- Follow `docs/quality/DIAGNOSTICS-AND-UAT.md`.
- Keep the product mobile-first, Thai-first, tactile, direct, and recognizable as 1Z.
- Avoid generic AI-style gradients, gratuitous glassmorphism, generic stock art, decorative metrics, repetitive dashboard cards, and unnecessary settings.
- Preserve safe-area behavior, accessible focus/pressed states, readable Thai text, and reduced-motion support.
- Respect the viewport-bound game-screen behavior and allow Home to scroll as specified.
- Do not add player-name or player-count setup unless the Owner changes the product rule.
- Do not claim the web app can hide iOS system UI or force Safari orientation.
- Do not invent mechanics or content beyond approved scope.

## 7. Repository and change-control rules

1. **Never assume `main` is the implementation baseline.** Inspect the branch and commit graph. At the initial audit snapshot, `main` contained only the initial commit while feature work lived on separate branches.
2. Before any write, verify the intended branch exists, its current HEAD, the base commit, and whether the target file already exists.
3. Use a narrowly scoped branch and commit. Do not mix documentation governance work with game code or unrelated Phase changes.
4. Do not change the default branch, branch protection, repository settings, merge strategy, or existing Pull Requests without explicit Owner approval.
5. Do not merge, rebase shared work, force-push, tag, deploy, or publish without explicit authorization.
6. Preserve Owner-controlled content and any documented no-touch file. In particular, inspect the current Owner amendment before touching `src/games/finger-picker/tasks.ts`; do not edit, reformat, replace, or regenerate that content without explicit authorization.
7. Do not clear, migrate, or overwrite local Music Library data as a troubleshooting shortcut. Follow the current Music Library and Player specifications and data-integrity rules.
8. Keep third-party licenses/notices accurate when introducing a dependency or asset.
9. Do not claim an action succeeded until GitHub or the relevant tool confirms its result.

## 8. Feature-specific safeguards

### Games and randomized interactions

- Preserve approved rules, selection fairness, random-number ownership, repeat policy, and replay behavior.
- Test boundary conditions and stale events/timers.
- Do not let audio, animation, or diagnostics consume or change a game's random sequence unless explicitly specified and approved.
- Do not alter other games or the Home/Hero surfaces as collateral changes.

### Shared Game SFX and Music systems

- Treat the existing Game SFX engine as the source of truth for game cues.
- Keep Music playback and Game SFX responsibilities separate as specified in the current Music Player architecture.
- Preserve mute, cue character, timing, cleanup, and failure tolerance.
- Never promise iOS background/lock-screen playback beyond tested browser/OS behavior.
- Use actual listening evidence for audible acceptance.
- Keep local media local; do not add cloud upload, remote streaming, or personal media to PWA precache unless the Owner approves a new scope.

### Music Library and local data

- Preserve existing IndexedDB records, original device files, read-only metadata, Favorites, and Playlists.
- Treat a later reported import/storage defect as an open acceptance item even if an earlier UAT or Phase closure was recorded.
- Separate automated storage tests from real browser/device import and persistence checks.

## 9. Standard delivery report

Every implementation or documentation change report should contain:

1. **Outcome:** what was created, changed, or intentionally not changed.
2. **Repository location:** branch, base SHA, candidate SHA, and changed files.
3. **Scope:** approved requirements followed and explicit exclusions preserved.
4. **UX/UI rationale:** changed surfaces, user problem solved, and UX/design references or principles used; state “not applicable” for work with no UX/UI impact.
5. **Quality:** exact checks run, results, workflow links, test counts, and known warnings/failures.
6. **Design Audit:** PASS/FAIL/NOT VERIFIED and whether evidence is source-only or physical.
7. **Owner UAT:** PASS/FAIL/PENDING with actual device/browser coverage; never infer missing coverage.
8. **Approval state:** Phase closure, merge, tag, and deployment must each be reported separately.
9. **Carry-forward:** unresolved defects, risks, assumptions, and next required Owner decision.

## 10. Definition of Ready and Definition of Done

### Definition of Ready

A feature is ready for implementation only when:

- the repository and base commit have been verified;
- current Owner decisions and applicable source documents have been inspected;
- scope and non-goals are explicit;
- product behavior/content is defined where relevant;
- UX/UI proposal and rationale are ready where the feature changes the experience;
- Technical Specification, file scope, non-regression boundaries, and test plan are ready;
- material questions/conflicts are resolved;
- the Owner has explicitly authorized implementation.

### Definition of Done

A Phase may be proposed for closure only when:

- approved scope is implemented without unauthorized expansion;
- mandatory automated checks pass on the final candidate SHA;
- changed screens/components pass the Design Hard Gate;
- required physical Owner UAT passes with actual environments recorded;
- documentation and evidence are updated;
- the Owner explicitly approves Phase closure.

Merge, tagging, deployment, and the next Phase are not implied by Definition of Done; each follows its own approval requirement.

## 11. Initial governance observations

The following were observed while preparing this first version and are prompts for future review, not automatic change authorization:

- The repository's default branch and most recent working branch are not the same. Always verify the baseline before working.
- The repository has historical Draft/WIP Pull Requests. Review their current relevance before closing, retargeting, or merging any of them.
- Branch protection was not enabled on the branches inspected during the initial audit. Any change to protection or rulesets requires an explicit Owner decision.
- Some Phase documents contain historical closure records followed by later corrective follow-ups. Status summaries must surface the newest evidence and any reopened acceptance work.
- The general README does not yet describe the full current game and music product scope. Updating it should be a separate, scoped documentation task.

## 12. Change control for this operating model

This operating model is approved by the Product Owner as the standard responsibility and hand-off framework for 1Z as of 2026-12-24. It does not supersede existing Phase specifications or Owner amendments. Changes to the role structure, mandatory gates, or approval authority must be made as a versioned documentation change with a rationale and explicit Owner approval.

---

**Owner Approval:** APPROVED — 2026-12-24. This document is the accepted 1Z team operating model. No source-code, gameplay, music, database, branch-protection, merge, or deployment changes are authorized by this approval.
