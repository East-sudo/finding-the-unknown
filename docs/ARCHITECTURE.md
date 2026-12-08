# Architecture

The application is a static React client. Vite builds it. A service worker caches the build. IndexedDB stores the student’s work.

## Layers

| Layer | Location | Responsibility |
| --- | --- | --- |
| Engine | `src/engine` | Exact arithmetic, factorisation, quadratics, a safe parser, answer diagnosis, generation and scoring |
| Content | `src/content` | Typed course, glossary, reference and authored questions |
| Interface | `src/components` | Layout, KaTeX, controls, diagrams and the laboratory models |
| State | `src/stores` | Preferences and progress, hydrated from IndexedDB |
| Persistence | `src/persistence` | Dexie schema version 1, export, import and reset |
| Routes | `src/app`, `src/routes` | Shell and the nine principal areas |

Mathematical calculations stay in the engine. Lesson prose stays in content. A component asks the engine for a result and renders it.

## Routing

React Router uses `import.meta.env.BASE_URL` with the trailing slash removed. The areas are Home, Course, Laboratory, Practice, Assessment, Reference, Glossary, Progress and Settings.

Guided reading shows one section, with previous and next links. Continuous reading renders every chapter in one page. Both modes mount the same model components, so a control in a lesson is the control in the laboratory.

## Models

`src/components/interactive/registry.tsx` lists the twenty-two models. Each entry has a title, a short explanation, suggested experiments, the related chapter, and a lazy component. Lesson blocks of type `model` look the component up by id. The laboratory route renders the same component on its own page.

## Persistence

Dexie opens `finding-the-unknown`. Tables hold lessons, attempts, assessments, concept rows, reflections, bookmarks, preferences and a schema meta row. Preferences are also mirrored in `localStorage` under `ftu-preferences` so the theme can be applied before React starts, from `public/theme-init.js`.

Import checks the application name, the schema version, the presence of the expected arrays, and the length of reflection notes. A file from another application is rejected. Reset clears learning records and keeps preferences.

## Offline and updates

`vite-plugin-pwa` is enabled except when Vite’s mode is `test`, so Vitest does not register a worker. The production worker uses `registerType: 'prompt'`. The shell shows a refresh control when a new worker is waiting, and withholds that control on the assessment route. Progress is not stored in the cache, so replacing the application shell leaves IndexedDB in place.

## Adding another course later

A course is a `Course` value: chapters, sections and blocks. Blocks are paragraphs, headings, mathematics, callouts, lists, proofs, examples, models, the elimination table, questions and reflections. Questions are `Question` values with a format the grader already understands. A new course can reuse the shell, the engine and the question card if its content matches those types.
