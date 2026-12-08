# Curriculum implementation status

Updated 8 December 2026 after Lessons 2–7 were implemented. Formal approval has not been given.

Approval is recorded only when the user states it. Lessons 1–7 are awaiting user review.

| Lesson | Specification | Implementation | Mathematical check | Approval |
|---|---|---|---|---|
| 1 — Hidden Structure | Defined | Implemented | Authored answers graded | AWAITING USER REVIEW |
| 2 — Thinking Backwards | Defined | Implemented | Authored answers graded | AWAITING USER REVIEW |
| 3 — Seeing Algebra | Defined | Implemented | Authored answers graded | AWAITING USER REVIEW |
| 4 — Understanding Quadratics | Defined | Implemented | Authored answers graded | AWAITING USER REVIEW |
| 5 — Negative Numbers | Defined | Implemented | Authored answers graded | AWAITING USER REVIEW |
| 6 — Advanced Factorisation | Defined | Implemented | Authored answers graded | AWAITING USER REVIEW |
| 7 — Putting Everything Together | Defined | Implemented | Authored answers graded | AWAITING USER REVIEW |

Lesson 5 is published at `/algebra/lessons/negative-numbers`. Lesson 7 is published at `/algebra/lessons/synthesis`. Those ids were already registered, so they were not renamed.

## Counts in the lesson modules

| Lesson | Sections | Activities | Examples | Guided | Independent | Conceptual | Misconception | Extension | Assessment | Reflection |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 12 | 8 | 5 | 8 | 12 | 8 | 6 | 4 | 10 | 3 |
| 2 | 15 | 8 | 5 | 8 | 12 | 8 | 6 | 4 | 10 | 3 |
| 3 | 15 | 8 | 5 | 8 | 12 | 8 | 6 | 4 | 10 | 3 |
| 4 | 17 | 8 | 8 | 8 | 12 | 8 | 6 | 4 | 10 | 3 |
| 5 | 15 | 8 | 6 | 8 | 12 | 8 | 6 | 4 | 10 | 3 |
| 6 | 16 | 8 | 7 | 8 | 12 | 8 | 6 | 4 | 10 | 3 |
| 7 | 16 | 8 | 5 | 8 | 13 | 8 | 6 | 4 | 10 | 3 |

The cumulative assessment has 42 further questions and is not included in the lesson columns. Generated practice is not included either. Lesson 6 labels its cubic factor-theorem example as optional.

## Checks on 8 December 2026

- `npx tsc -b` passed.
- `npx vitest run` passed 88 tests. `src/curriculum/algebraLessons.test.ts` grades every markable authored answer, including the cumulative questions.
- `npx oxlint` reported no errors. Warnings remain for a service-worker effect, a rational `this` alias, and component files that also export activity maps.
- `npx playwright test` passed 22 tests after a production build, on desktop Chrome and a Pixel 5 viewport. Finding the Unknown, the class-test crash course, Lesson 1 offline reload, and the new algebra routes were included.
- The two-build service-worker update script was not run again.
- Lighthouse was not run again.

## Known limits

- The integer factoriser checks a complete split into linear factors in `x`. Quartics that leave a real quadratic factor are choice questions, not expression questions.
- The cubic activity tests the factor theorem on `x³ − 1`. It does not factorise arbitrary cubics.
- Practice is a seeded selection from checked structures. It is not an open-ended symbolic generator.
- A negative discriminant, a negative root, a negative coefficient and a negative bracket constant are taught as different ideas. The software does not assess an unrestricted written explanation; those items use a rubric.

## Checks actually run on 8 December 2026

- `npx vitest run` before the curriculum work: 4 files, 46 tests, passed.
- `npx tsc -b --pretty false` after Lesson 1: passed.
- `npx vitest run` after Lesson 1: 5 files, 52 tests, passed. The extra file is `src/curriculum/curriculum.test.tsx`, including a check that Lesson 1 progress is stored beside an existing Finding the Unknown section.
- `npx oxlint` on the curriculum modules and the edited shell files: no errors. Two existing-style warnings remain (a state update in the service-worker effect, and a constants export beside the activity components).
- `npx playwright test`: 18 passed. That run built the production bundle, then checked desktop Chrome and a Pixel 5 viewport. It includes the original Finding the Unknown flows and a Lesson 1 reload while offline.
- Lighthouse was not run in that first pass.

## Foundation refinement, same day

- Multivariate equivalence and `common-factor` completeness are implemented and covered by `src/engine/engine.test.ts`.
- Schema version is 2. A schema 1 import keeps existing lesson rows. Lesson assessment summaries round-trip through export and import.
- `scripts/verify-sw-update.mjs` passed: production build `alpha` updated to `beta`, the saved lesson stayed completed, and the home page reloaded offline.
- `npx tsc -b` passed. `npx vitest run` passed 79 tests. `npx oxlint` on the changed modules reported no errors.
- `npx playwright test` passed 18 tests again after the refinement.
- `npm run build` passed after the factor-array role fix.
- Lighthouse snapshot of Lesson 1: accessibility 100 and best practices 100 on desktop and mobile. No performance score and no PWA category score were returned by that tool.

## Lesson 1 content counted in source

- 5 worked examples.
- 8 interactive activities.
- 8 guided, 12 independent, 8 conceptual, 6 misconception, 4 extension, 10 assessment, 3 reflection items.
