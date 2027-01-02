# Notes for AI assistants

**Start every session by reading this file.** Then open only the files the task needs, and update this file when the layout, rules or plan change.

## Rules from the owner
- Work on `motionforge/initial-build`. Never push to `main`; changes reach it through pull requests.
- The PR tool's form doesn't show for the owner. Give this link instead: <https://github.com/ChiragMishra2108/Motion-Forge/compare/main...motionforge/initial-build?expand=1>
- Don't claim anything is tested unless it was run.
- The design overhaul is on hold until the owner asks for it.

## Shape
Static site: one `index.html`, no build step, hash routing. Sizes are rounded.

| File (KB) | Owns | Route |
| --- | --- | --- |
| `js/safety.js` (2.5) | save warnings, image shrinking, Ctrl+K, template confirm. Loads first | |
| `js/components.js` (9) | registry `window.MF` | |
| `js/more.js` (4), `js/blocks.js` (7), `js/graphics.js` (6) | more registry rows | |
| `js/app.js` (9) | registry patches, library grid, detail page, code export | `#library`, `#<id>` |
| `js/forge.js` (16) | Style Forge | `#forge` |
| `js/composer.js` (16) | page composer and page export | `#composer` |
| `js/canvas.js` (19) | Free Canvas | `#create` |
| `js/lab.js` (10) | Effects Lab | `#lab` |
| `js/templates.js` (4) | templates page | `#templates` |
| `js/extras.js` (6) | docs page, highlighting, ZIP, library filter | `#docs` |
| `js/showcase.js` (4) | library category zones and colors | |
| `js/scene.js` (3.5) | front page particles and routing | empty hash |
| `js/studio.js` (2.5) | banner artwork | |
| `js/electric.js` (2) | grouped navigation | |

Script order: safety, components, more, graphics, blocks, app, forge, composer, lab, extras, showcase, scene, studio, templates, canvas, electric.

CSS order (later wins): app, composer, extras, theme, front, studio, templates, electric. `forge.js` and `canvas.js` also inject their own CSS.

## Registry row
`[id, name, category, html, css, js]`. In CSS `&` is the component scope; in HTML `$` is the editable text. `js` receives the wrapper as `el` and may return a cleanup function.

## Traps
- `app.js` edits `MF` at load (size and border controls, accessibility, reduced motion). The composer reads `MF` once, after that.
- `forge.js` must load before `composer.js`, which adds a button to the Forge.
- A new category needs a palette entry in `showcase.js`, or the library crashes.
- Component ids must differ from composer section types (navbar, hero, text, features, gallery, stats, testimonials, faq, footer) and from route names.
- The library filter looks for `animation:`, `:hover` and `onpointer` in registry strings.
- Site styles for `a`, `h1`, `header`, `footer` and `aside` can leak into previews, so previews stop matching exports.
- `templates.js` applies templates by clicking the composer's own controls.
- Saved data lives in `localStorage`: `mf-page`, `mf-canvas`, `mf-forge`, `mf-forge-last`, `mf-fav`, `mf-recent`, and `mf-<component id>`.

## Checking changes
There are no tests in the repo yet (see plan step 1). For a one-file preview, inline every `css/*.css` and `js/*.js` tag of `index.html`.

## Plan
One pull request per step, in this order. Tick a step when it is merged.

- [ ] **1. Safety net.** Add `tests/smoke.py` (Playwright): every route loads without errors, 59 components render, page and canvas exports open, TSX passes `tsc --strict`. Run it after every later step.
- [ ] **2. Cleanup, no visual change.** Delete dead styles (`theme.css` hero rules: `.hero`, `.marquee`, `.kicker`, `.float`, `#orbit`, `#ticker`, `#lava`). Merge the eight stylesheets. Split `canvas.js`, `composer.js` and `forge.js`, and break up lines longer than 200 characters.
- [ ] **3. Composer.** Button links, redo, image uploads, separate fields instead of `|`.
- [ ] **4. Editing.** Editable Forge blocks in the composer, editable text for all component content, real template previews.
- [ ] **5. Design overhaul.** On hold. Show a preview before coding: live components on the landing page, one button style, plain headings, no tilted cards or big banners. Keep the particle sculpture unless the owner says otherwise.
- [ ] **6. Launch.** Check on a real phone and in other browsers, then add the live link to the README.

Owner's jobs, which cost no tokens: turn on GitHub Pages, and upload `social.png` (used by `index.html`) to the repo's top folder.
