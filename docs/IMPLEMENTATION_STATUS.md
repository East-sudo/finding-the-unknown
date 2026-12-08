# Implementation status

This file is a working record. The delivery report in the session that last changed it is the place that distinguishes what was run from what was only implemented.

## In place

- Vite, React, TypeScript strict, Tailwind, React Router, local KaTeX, Dexie, Zustand, Workbox via vite-plugin-pwa.
- Exact arithmetic engine, safe parser, factorisation, quadratic solving, answer diagnosis, seeded generation, mastery rules.
- Twelve course chapters, glossary, reference, and the authored question bank.
- Twenty-two laboratory models, shared by the course and the laboratory route.
- Guided and continuous reading.
- Practice with authored questions, generated sets, and a prompt toward a concept that needs more study.
- A 32-question assessment in learning and independent modes, with resume, a result summary, and a print control.
- Progress, reflections, export, import and confirmed reset.
- Light, dark and system theme, text scale, reduced motion, install notes, offline banner, and an update control that waits during an assessment.
- Icons, manifest, service worker configuration, Netlify redirects and headers, Vercel rewrites, and a GitHub Pages `404.html` copy.

## Checks recorded with this implementation

On 8 December 2026, in this workspace:

- `npm run test` — 4 files, 46 tests, all passed. That includes the mathematical engine, the content integrity checks, the component behaviour checks, and progress export and import.
- `npm run test:e2e` — 16 tests passed: 8 on desktop Chrome and 8 on a Pixel 5 viewport. They covered the home challenge, guided and continuous reading, a practice answer, assessment resume after refresh, export and import, dark mode, the web manifest, and offline navigation after the service worker was controlling the page.
- The production build used by those end-to-end tests completed, including `tsc -b`.
- Lighthouse was not run. No performance, accessibility or best-practices score is claimed.
- A physical phone was not used. The mobile result is a Playwright Pixel 5 viewport.

## Known limits

- Interactive factor listing stops at 1,000,000. The engine can enumerate further, up to the bound in `src/engine/limits.ts`, but the page does not attempt that.
- The prime-factor tree is for interactive splitting up to 100,000.
- Factor arrays draw individual cells only up to 80 cells.
- Open explanations are compared with a rubric. They are not marked by a language model.
- Complex numbers are an optional extension, separated from the GCSE core.
- Browser storage can be cleared by the student or the browser. The JSON export is the backup.
- The reduced-complexity preference is stored and applied as a document attribute. There is no second, simpler diagram set behind it.
- `npm audit` reports moderate advisories in the dependency tree. They were not removed by a forced upgrade.
- Teaching prose covers every specified topic, with proofs and examples, in a compact form rather than as a printed textbook chapter.
