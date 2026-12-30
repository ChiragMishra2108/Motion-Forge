<p align="center">
  <img src="docs/banner.svg" alt="MotionForge: make it move" width="100%">
</p>

<h1 align="center">MotionForge</h1>

<p align="center">
  <b>Free animated web components, graphics and page tools.</b><br>
  Plain HTML, CSS and JavaScript. No install, no build step.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/license-MIT-d4ff3f?style=for-the-badge" alt="MIT license">
  <img src="https://img.shields.io/badge/components-59-ff2e93?style=for-the-badge" alt="59 components">
  <img src="https://img.shields.io/badge/build_step-none-00e0ff?style=for-the-badge" alt="No build step">
</p>

## What you can do

| Tool | What it does | What you get |
| --- | --- | --- |
| 🧩 **Components** | 59 live parts in 8 categories. Tune color, size, borders and motion. | HTML, CSS, React JSX or TSX, ZIP |
| 🎛️ **Style Forge** | Design a button, card, input or badge from 8 starting looks. | CSS, React, Tailwind |
| 🎨 **Free Canvas** | Shapes, text, images and hand drawing with animation, plus a code mode. | HTML, React |
| 🗂️ **Templates** | 10 starting pages. | A page in the Composer |
| 🧱 **Composer** | Stack and reorder sections and components. | One HTML file |
| ✨ **Effects Lab** | Gradient, background, text, cursor and shape studios. | HTML, CSS |

## Quick start

```bash
git clone https://github.com/ChiragMishra2108/Motion-Forge.git
cd Motion-Forge
python3 -m http.server 8000
```

Then open <http://localhost:8000>. Opening `index.html` directly works too.

## Host it for free

1. Go to **Settings → Pages**.
2. Under **Source**, choose **Deploy from a branch**.
3. Pick `main` and `/ (root)`, then **Save**.

Every merge into `main` then updates the site.

## Shortcuts

| Keys | Action |
| --- | --- |
| `Ctrl` / `⌘` + `K` | Search components |
| `Delete` | Remove the selected canvas layer |
| `Ctrl` / `⌘` + `D` | Duplicate a canvas layer |
| `Ctrl` / `⌘` + `Z` | Undo on the canvas |
| Arrow keys (`Shift` for bigger steps) | Nudge a canvas layer |

## Project layout

```text
index.html
css/             app.css is the base; electric.css loads late and sets the current look
js/
  safety.js      loads first: save warnings, image shrinking, search shortcut
  components.js  component registry
  more.js        more components
  graphics.js    canvas and WebGL graphics
  blocks.js      navbars, forms, cards and other page elements
  app.js         library, detail pages and code export
  forge.js       Style Forge
  composer.js    page composer
  canvas.js      Free Canvas
  templates.js   templates page
  lab.js         Effects Lab
  extras.js      docs, ZIP export and filters
  showcase.js    library layout
  scene.js       front page particle sculpture
  studio.js      page banner artwork
  electric.js    grouped navigation
docs/            README artwork
```

## Add a component

Add a row in `js/more.js`:

```js
MF.push([
  'pulse-dot',   // unique id
  'Pulse dot',   // name
  'Loaders',     // an existing category
  '<i></i>',     // HTML, where "$" marks editable text
  '& i{display:block;width:40px;height:40px;border-radius:50%;background:var(--a);animation:k-dot var(--s) infinite alternate}@keyframes k-dot{to{scale:1.4}}'
  // optional sixth item: JavaScript that receives the element as `el`
]);
```

- `&` stands for the component's own scope.
- Use `var(--a)`, `--b`, `--r`, `--s`, `--g` or `--f` and a matching control appears.
- Avoid `<header>`, `<footer>` and `<aside>`, because the site's styles target them.

## Good to know

- Your saved work stays in your browser. It isn't uploaded anywhere.
- Fonts load from Google Fonts. Offline, system fonts are used.
- Tested in Chromium. Other browsers and real phones haven't been tested.
- TSX exports pass strict TypeScript. Tailwind output targets Tailwind 3.4.
- Sample forms and links are placeholders, so connect them before publishing.
- There is no automated test suite in the repository yet.

## Not built yet

Image uploads and button links in the Composer, redo, editable text in every component, and ZIP export for pages and effects.

## License

[MIT](LICENSE) © 2026 Chirag Mishra
