# Deployment

The production output is the `dist` directory from `npm run build`. It is a static site.

## Local preview

```bash
npm run build
npm run preview -- --host 127.0.0.1 --port 4173
```

Open `http://127.0.0.1:4173`. Service workers are allowed on localhost.

## Base path

The default base is `/`, which suits a site at the root of a domain. For GitHub Pages under a repository name:

```bash
VITE_BASE=/finding-the-unknown/ npm run build
```

Use the real repository name, with leading and trailing slashes. The same value is the router basename and the service-worker scope.

## Hosts

- **Netlify.** `public/_redirects` sends every path to `index.html` with status 200. `public/_headers` sets a content security policy and a few hardening headers.
- **Vercel.** `vercel.json` rewrites unknown paths to `index.html`.
- **Cloudflare Pages.** Use the static build command `npm run build` and the output directory `dist`. Add a SPA fallback to `index.html` in the project settings if the host does not honour `_redirects`.
- **GitHub Pages.** Build with `VITE_BASE` set to the repository path. The build copies `index.html` to `404.html`, which GitHub Pages serves for unknown paths so the client router can recover. GitHub Pages does not apply the Netlify header file. Serve the site over HTTPS, which Pages does.

## Content security policy

The policy in `public/_headers` is:

`default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; manifest-src 'self'; worker-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'`

`style-src 'unsafe-inline'` is required because KaTeX writes layout styles. Scripts are external, including the small theme script in `public/theme-init.js`. Hosts that cannot set headers still run the application; they simply do not send this policy.

## Updates

The production service worker is generated with `registerType: 'prompt'`, `skipWaiting: false` and `cleanupOutdatedCaches: true`. A new build installs beside the current one and does not take the page until the student asks.

1. On the next visit the waiting worker is detected.
2. The header shows “Refresh to update” in a polite live region.
3. On `/assessment`, and on an algebra lesson page while that lesson’s assessment record is `in-progress`, the button is replaced by a notice. The update waits.
4. Choosing the button writes `updatePreparedAt` on the schema meta row, then asks the waiting worker to activate and reloads.
5. The new worker claims the page. Its precache includes the new lesson bundles. Older precaches are removed. IndexedDB is not part of that cache and is not cleared.

`scripts/verify-sw-update.mjs` builds two production copies, labelled `alpha` and `beta`, and checks the hand-off in Chromium. On 8 December 2026 that script passed: the page changed from `alpha` to `beta`, a saved `known-unknown` lesson stayed `completed`, and the home page still opened while offline.

Do not force a reload from the hosting layer while someone may be in an assessment.

## Privacy on the host

Do not add analytics to the host configuration. The application itself makes no remote calls after it has been loaded.
