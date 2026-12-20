# AGENTS.md

Guidelines for coding agents working in the **City Route Finder** repository.

## Project overview

Static, zero-dependency browser app built for the **Rubikamp Foundation · Session 4** directed-graph shortest-path assignment. It serves directly from `docs/` via GitHub Pages and also runs locally by opening `docs/index.html` over `file://`.

## Directory structure

- `docs/index.html` — HTML entry point, SVG map (`viewBox="0 0 960 600"`), controls, and status bar.
- `docs/assets/graph.js` — Embedded copy of `graph.json` (`const graph = ...`) with 20 nodes and 31 directed edges. Do not convert to `fetch()` or ES modules that break `file://` opening.
- `docs/assets/search.js` — Pure pathfinding module (`makeRouteFinder({ nodes, edges })`). Keep it completely free of DOM/SVG code.
- `docs/assets/app.js` — SVG rendering, event handlers, label alignment, selection state, and route highlighting.
- `docs/assets/style.css` — Layout, visual states, and mobile-responsive rules (`@media (max-width: 720px)`).
- `docs/.nojekyll` — Disables Jekyll processing on GitHub Pages.
- `tests/search.test.js` — Zero-dependency Node.js verification script.
- `.github/workflows/pages.yml` — Runs tests and deploys `docs/` to GitHub Pages on push to `main`.
- `materials/` — Git-ignored reference folder (`route-finder.zip` and course PDF). Never commit files inside `materials/`.

## Commands

- **Run tests:** `node tests/search.test.js`
- **Local run:** Open `docs/index.html` directly in a browser (no server or install required).

## Key conventions and constraints

1. **Directed edges only:** Never add reverse edges automatically. Treat `nodes[].x` and `nodes[].y` as drawing coordinates only, never as distance heuristics for travel time.
2. **Separation of concerns:** Keep `docs/assets/search.js` DOM-free so it stays directly testable in Node and easy to explain.
3. **Zero-build & `file://` compatible:** Use plain HTML, CSS, and classic deferred `<script>` tags with relative asset paths so the app works both locally and under a GitHub Pages subpath.
4. **Graph fidelity:** Preserve the 20 nodes, 31 directed edges, and `unit: "minutes"` from `materials/route-finder.zip` unless explicitly asked to change the map.
5. **Accessibility & mobile:** Keep keyboard navigation (`Tab`, `Enter`, `Space`), visible `:focus-visible` states, `aria-label` / `aria-live` announcements, and touch-friendly controls on narrow viewports (`<= 720px`). Keep SVG node labels inside the `960x600` viewBox (right-edge nodes align left).
6. **Git commits:** Use Conventional Commits (`feat:`, `fix:`, `docs:`, `ci:`, `test:`, `refactor:`).

## Verification before finishing

- Run `node tests/search.test.js` whenever `docs/assets/search.js` or `docs/assets/graph.js` changes.
- Confirm `.gitignore` still excludes `/materials/` and no ignored files are staged.
