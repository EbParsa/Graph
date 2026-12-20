# City Route Finder

Interactive directed-graph route finder for **Rubikamp Foundation · Session 4** homework.

Choose a start and a destination by clicking or tapping any place on the map (Tab + Enter/Space also work). Use **Swap** to reverse the trip, click another place to start a new search, or use **Clear route** to reset. On phones, swipe horizontally across the map so every place stays easy to tap.

## Run locally

Open `docs/index.html` directly in a browser. No server, build step, or dependencies are needed.

To run the automated search tests (requires Node.js):

```bash
node tests/search.test.js
```

## Deploy to GitHub Pages (GitHub Actions)

This repository includes `.github/workflows/pages.yml`, which automatically runs `node tests/search.test.js` and deploys `docs/` on every push to `main`.

To enable it once on GitHub:

1. Open **Settings → Pages** in the GitHub repository.
2. Under **Build and deployment**, set **Source** to **GitHub Actions**.
3. Push to `main` (or trigger the workflow manually from the **Actions** tab).

The `.nojekyll` file in `docs/` prevents Jekyll processing, and all asset paths in `docs/index.html` are relative.

## Project layout

- `docs/index.html` — page entry point, SVG map container, and controls (`Swap`, `Clear route`).
- `docs/assets/graph.js` — city data from `graph.json` in `route-finder.zip` (20 places, 31 directed edges, embedded as a JS global so it works over `file://`).
- `docs/assets/search.js` — pathfinding logic kept strictly separate from DOM/SVG rendering.
- `docs/assets/app.js` — SVG rendering, click/keyboard interaction, label alignment, and route highlighting.
- `docs/assets/style.css` — desktop and phone-responsive styles.
- `tests/search.test.js` — zero-dependency Node test suite (checks required routes, all 400 pairs against Dijkstra, and input guards).
- `.github/workflows/pages.yml` — CI test + GitHub Pages deploy workflow.
- `materials/` — local, Git-ignored folder containing the source ZIP and Session 4 PDF.

## How it works (Session 5 notes)

### 1. Algorithm choice: A* vs. Dijkstra

`docs/assets/search.js` implements **A\*** with an admissible heuristic:

- Before searching, a backward BFS counts the minimum number of hops still needed to reach `destination`.
- Multiplying `hops(node)` by `cheapestRoad` (the smallest edge weight in the graph, `1` minute) gives a lower bound that can never overestimate the true remaining travel time.
- The backward pass only **estimates** remaining cost and checks reachability; it does not add reverse roads.

**Trade-off vs. Dijkstra:** On a small 20-node map, running a backward BFS before A* actually visits more nodes overall than plain Dijkstra's single forward pass. However, it satisfies the admissible-heuristic requirement cleanly without relying on screen `(x, y)` coordinates (which the homework warns only control drawing, not travel time). All 400 node pairs match Dijkstra exactly.

### 2. Drawing one arrow

Each edge connects `from = (x1, y1)` to `to = (x2, y2)` using a unit direction vector:

```js
const length = Math.hypot(to.x - from.x, to.y - from.y);
const dx = (to.x - from.x) / length;
const dy = (to.y - from.y) / length;
```

With circle radius `23`:

- The line starts at `from + d * (radius + 2)` so it leaves the outer edge cleanly.
- The line ends at `to - d * (radius + 10)` so the SVG `<marker>` arrowhead sits visibly outside the receiving circle.
- Right-edge nodes (`E`, `J`, `O`, `T` at `x = 860`) align their place names to the **left** (`text-anchor: end`) so labels like `Lighthouse` never clip off the `960`-wide `viewBox`.

### 3. Recovering the route

When A* pops `destination`, it walks backward through `previousRoad` (`stop = road.from`) until reaching `start`, then reverses the list of roads to produce the ordered path and total minutes.

### 4. Why `B → A` has no route

Every edge is strictly one-way, and **node `A` (School) has zero incoming edges**. No path from any other place can end at `A`, so both `B → A` and `T → A` return `null` (`No route`).

## Test results

Verified with `node tests/search.test.js`:

| Search | Expected & actual result |
| --- | --- |
| `A → B` | `A → F → G → B` · **5 minutes** (direct road `9` min stays unlit) |
| `B → A` | **No route** (previous highlights cleared) |
| `G → G` | `G` · **0 minutes** |
| `A → T` | `A → F → G → B → C → D → E → J → O → S → T` · **34 minutes** |
| `T → A` | **No route** |

Additional checks:
- Graph integrity: 20 nodes, 31 directed edges, unit `minutes`.
- All 400 `(start, destination)` pairs match Dijkstra (`0` mismatches, `37` unreachable pairs).
- Edge-case guards pass: unknown node IDs return `null`, empty edge list works, negative weights throw `RangeError`, and unknown edge endpoints throw `Error`.
