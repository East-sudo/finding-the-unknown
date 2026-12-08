# Accessibility

The target is WCAG 2.2 AA as far as the interface can reasonably meet it. This document records what is implemented and what has not been certified by an external audit.

## Implemented

- A skip link points at the main content.
- Navigation uses a list of links, a button to open the drawer, and visible focus outlines.
- Controls have accessible names. Sliders have a matching numeric field.
- Ordering exercises use Move up and Move down buttons rather than drag and drop.
- KaTeX is rendered with HTML and MathML.
- Diagrams that carry a result include a text summary or an `aria-label`. The segmented number bar is hidden from assistive technology when the same values are written beside it.
- Status is written in words as well as colour. A tick or cross is marked decorative.
- Light and dark themes use the design tokens in `src/styles/index.css`. System theme follows the operating system.
- `prefers-reduced-motion` shortens animation. The settings page can also set a `reduce-motion` class.
- A reduced-complexity setting sets `data-complexity="reduced"` on the document. It is stored with the other preferences.
- Text scale is a user setting applied as `--user-scale` on the root font size.
- Feedback that should be announced uses `role="status"`.
- The formal assessment has no time limit.

## Checked on 8 December 2026

A Lighthouse snapshot of `/algebra/lessons/hidden-structure` scored accessibility 100 and best practices 100 for both the desktop and mobile profiles. An earlier navigation audit scored accessibility 97 because the rectangular factor arrays used `aria-label` on a `div` with no role. Those arrays now have `role="img"`. The same audit’s best-practices score was 100.

The update notice is a polite live region. The refresh control is a button with the name “Refresh to update”, and it is withheld on the formal assessment and while a lesson assessment on the open lesson is still in progress. Factor-array cells, the distributive rectangle and the algebraic answer field have accessible names. Sliders keep a numeric field. Focus outlines come from `:focus-visible`. `prefers-reduced-motion` is honoured in CSS.

## Not claimed

The available Lighthouse run did not include a performance category or a PWA category. No VoiceOver, NVDA or TalkBack pass was recorded. Colour contrast was not measured with a separate contrast analyser on every screen. A full keyboard tour of every laboratory model was not recorded. The reduced-complexity flag is available to future components; it does not yet hide a separate decorative layer, because the diagrams are the content. The audit also reported a missing `robots.txt`; this course does not publish one.
