# Finding the Unknown

**The Mathematics of Sums, Products and Deduction**

An installable, offline Progressive Web Application for GCSE Higher Tier students. It teaches how to recover two unknown numbers from their sum and product, and why quadratic factorisation is that recovery written in algebra.

The application runs entirely in the browser. It does not need an account, a server, an API key, or a network connection after the application shell has been cached.

## Technology

- React 19 and TypeScript in strict mode
- Vite 8 and Tailwind CSS 4
- React Router
- KaTeX, bundled locally, with MathML output
- Zustand for preferences and progress
- Dexie and IndexedDB for persistence
- vite-plugin-pwa and Workbox
- Vitest, Testing Library and Playwright

Source Sans 3 and the KaTeX fonts are bundled. Nothing is loaded from a CDN.

## Commands

```bash
npm install
npm run dev
npm run build
npm run preview
npm run test
npm run test:e2e
npm run lint
npm run typecheck
```

`npm run dev` serves the application at the Vite development URL. `npm run build` typechecks, builds the production bundle, and copies `dist/index.html` to `dist/404.html` so a host such as GitHub Pages can recover client-side routes. `npm run preview` serves that production build.

## Install the application

After a production build is open in a supported browser:

- Chrome or Edge on a computer: use the install icon in the address bar.
- Android: use the browser menu and choose Install app, or Add to Home screen.
- iPhone: open the Share menu and choose Add to Home Screen. iOS does not always fire the standard install prompt.

The installed application uses the standalone display mode. Progress stays in IndexedDB on that device.

## Offline use

The service worker caches the application shell, lesson modules, fonts, icons and mathematical rendering assets. Lesson progress is stored locally, so it remains available when the device is offline. The first visit has to happen online, or from a local preview, so that the cache can be filled.

An update is offered with a refresh control. The control is withheld while an assessment is open, so a new version does not reload in the middle of an attempt. Refreshing applies the update and does not delete IndexedDB progress.

## Privacy

No account is created. Answers, notes and preferences stay in this browser unless you export them. Export writes a JSON file that you choose where to save. Import reads a file you choose. Clearing the browser’s site data deletes the local copy, which is why the export exists.

The application does not include analytics, advertising, or a remote database.

## Repository guide

- `src/engine` — exact arithmetic, parsing, quadratics and answer checking
- `src/content` — course text, glossary, reference and authored questions
- `src/components/interactive` — the twenty-two laboratory models
- `src/persistence` — IndexedDB schema, export, import and reset
- `docs` — architecture, curriculum, engine, accessibility, testing and deployment

Further detail is in [AGENTS.md](AGENTS.md) and the files under `docs/`.
