# Notes for AI assistants

Read this before opening source files. Then open only the files the task needs.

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
There are no tests in the repo. So far changes were checked with Playwright scripts written on the spot, and TSX exports with `tsc --strict`. For a one-file preview, inline every `css/*.css` and `js/*.js` tag of `index.html`.

## Cleanup worth doing
- Lines run past 2,000 characters and several files pass 10 KB. The GitHub connector resends a whole file for any edit, so splitting them saves the most.
- `theme.css` still styles a removed hero (`.hero`, `.marquee`, `.kicker`, `.float`, `#orbit`, `#ticker`, `#lava`).
- Eight layered stylesheets override each other and should be merged.

## Open items
- Composer: image uploads, button links, redo, separate fields instead of `|`, editable Forge blocks, real template previews.
- Editable text for all component content.
- `social.png` (used by `index.html`) still needs uploading.
