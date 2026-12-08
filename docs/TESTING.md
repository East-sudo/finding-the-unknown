# Testing

## Commands

```bash
npm run test
npm run test:e2e
npm run lint
npm run typecheck
```

Unit and component tests use Vitest and jsdom. `src/tests/setup.ts` installs fake IndexedDB and Testing Library cleanup. End-to-end tests use Playwright against `npm run build` and `npm run preview` on `http://127.0.0.1:4173`, with a desktop Chrome project and a Pixel 5 project.

## Engine tests

`src/engine/engine.test.ts` covers the required sum-and-product cases, including 11 and 24, the negative and mixed-sign cases, a repeated root, zeros, the rational pair from sum 2 and product 3/4, the exact irrational pair from sum 7 and product 11, a negative discriminant, `3 ± 2i`, and 499 with 501. It also covers factor pairs, the status of 1 and of 0, primes, reversed pairs, complete and incomplete factorisation, parser rejection of `eval` and `Function`, generated sessions, scores and mastery. Multivariate cases check `15ab + 10a`, `6x + 12`, `8x² + 12x`, `12x³ + 18x²`, `15a²b + 20ab²`, `-6x - 12`, `3xy + 6xz`, `2a(b + c)`, `(a + b)²` and `(a - b)(a + b)`, including equivalent but incomplete factorisations.

## Content tests

`src/content/content.test.ts` checks that the course has 12 chapters, the catalogue has 22 distinct models, there are at least 100 authored questions with unique ids, every lesson question and model id exists, the assessment lists 32 real questions, integer pair questions accept either order, complete factorisations of the authored targets are accepted, and the irrational pair for sum 7 and product 11 is accepted in exact form.

## Component tests

`src/components/app.behavior.test.tsx` checks that the constraint explorer’s numeric field changes the product and that reset restores it, that the linked width control updates the graph summary, that hints are absent until requested, that a wrong pair and an equivalent reversed pair are judged differently, that `(x + 8)(x + 3)` is accepted for `x² + 11x + 24`, that keyboard focus can reach Check answer, and that a completed section appears on the progress page.

## Persistence tests

`src/persistence/transfer.test.ts` exports a lesson, resets it, imports it back, and rejects a file from another application. It also imports a schema 1 file without dropping the lesson, then saves, resets and restores a finished Lesson 1 assessment summary.

## End-to-end coverage

`e2e/course.spec.ts` covers the home challenge, guided and continuous reading, a practice answer, assessment resumption after refresh, export and import, dark mode, the web manifest, offline navigation after the service worker is active, a Lesson 1 reload while offline, the class-test crash course, and the seven Understanding Algebra lessons plus the cumulative assessment, practice laboratory and revision sheets.

`scripts/verify-sw-update.mjs` is a separate Chromium check of an update between two production builds. It is not part of `npm run test:e2e`.

Playwright downloads its browsers on first use. If the browser install fails, the unit tests can still run and the end-to-end result should be reported as not executed.

## What these tests do not measure

On 8 December 2026, after Lessons 2–7, `npx tsc -b` passed, `npx oxlint` reported no errors, `npx vitest run` passed 88 tests, and `npx playwright test` passed 22 tests on desktop Chrome and a Pixel 5 viewport. That Playwright run built the production bundle. It reloaded Lesson 1 and the glossary while offline. It did not repeat the two-build service-worker update script, and Lighthouse was not run again. The earlier Lighthouse snapshot of Lesson 1 remains accessibility 100 and best practices 100, with no performance score and no PWA category score. These runs do not certify WCAG and do not prove behaviour on every phone.
