# Agent notes for Finding the Unknown

This file records the requirements and conventions that should survive later sessions.

## Product

The application is a client-only GCSE Higher Tier course in British English. It hosts two registered courses. Finding the Unknown remains the sums-and-products course. Understanding Algebra — From First Principles is registered separately under `/algebra`, with lesson modules in `src/curriculum`. Do not replace one course with the other. It teaches two numbers determined by a sum and a product, through to quadratic factorisation. The home page states the challenge (sum 11, product 24) and does not reveal 8 and 3. That pair appears later, inside the derivation.

Do not add a backend, accounts, analytics, advertising, external AI, or CDN assets. Do not use `eval` or the `Function` constructor to read student mathematics.

## Mathematics

- Use `Rational` and `Exact` for answers that should be exact. Show a decimal only as an approximation.
- Accept unordered pairs, either bracket order, and equivalent rationals.
- A question that asks for complete integer factorisation must reject an expanded polynomial and a linear factor that still has a common factor.
- Polynomial answers may use any single letter except `i`, which remains the imaginary unit. Implicit multiplication such as `15ab` is `15*a*b`. Equivalence and complete common-factor form are separate checks. `common-factor` mode accepts `5a(3b + 2)` for `15ab + 10a` and rejects `a(15b + 10)`.
- Generated questions are built from a chosen pair or a chosen discriminant, then checked against that construction.
- Mastery states, in `src/engine/assessment/scoring.ts`, are not-yet-explored, introduced, developing, demonstrated and secure. One wrong answer does not by itself remove a recent pattern. Reasoning questions are not auto-marked.

## Content

Lesson text for Finding the Unknown lives in `src/content/course.ts`. Understanding Algebra lessons live in `src/curriculum/understanding-algebra`. Lessons 1–7 are implemented. Lesson 5 keeps the id `negative-numbers` and Lesson 7 keeps the id `synthesis`. Extra routes are `/algebra/practice`, `/algebra/cumulative`, `/algebra/sheets` and `/algebra/reference`. Interactive models are registered in `src/components/interactive/registry.tsx` and, for algebra, in the lesson activity maps. Every model id used by a lesson must exist in that catalogue. Lessons 1–7 are awaiting user review until the user explicitly approves them.

## Interface

Colour is a second channel, not the only one: blue and teal for the two unknowns, amber for a relationship, purple for a derived quantity, green for a check that holds, red for a contradiction. Light, dark and system themes are preferences. Sliders have numeric fields. Hints stay hidden until requested. The worked solution stays hidden until the student has made an attempt, except for reflective items that use a rubric.

## Persistence

Database name: `finding-the-unknown`. Schema version: 2. Version 1 exports still import. The added table is `lessonAssessments`; existing tables are not cleared by the upgrade. Export files must use `app: "finding-the-unknown"`. Validate imports. Do not send student data anywhere.

## Build

Vite `base` comes from `VITE_BASE`, default `/`. A GitHub Pages project site needs `VITE_BASE=/repository-name/`. React Router uses that base. Do not switch the base to `./`, because the service worker needs an absolute base.

## Checks

Before calling the work finished, run `npm run typecheck`, `npm run lint`, `npm run test` and a production build. Run `npm run test:e2e` when Playwright browsers are installed. Do not report a test, a Lighthouse score, or an offline check that was not actually run.
