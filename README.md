# City Route Finder

Choose a start and a destination. Click another place to start a new search, or use **Clear route** to reset. Tab and Enter also work.

## Run locally

Open `docs/index.html` in a browser. No server, dependencies, or setup are needed.

## Deploy to GitHub Pages

1. Create an empty repository on GitHub.
2. Run `git remote add origin https://github.com/<owner>/<repository>.git` and `git push -u origin main` from this project directory.
3. In the GitHub repository, open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**. Select **`main`** and **`/docs`**, then click **Save**.
5. Once deployment finishes, open the site URL shown in **Settings → Pages**.

GitHub Pages serves the files in `docs/` directly. The `.nojekyll` file skips Jekyll, and the HTML uses relative asset paths so the site works under a repository URL.

## Project layout

- `docs/index.html` is the page entry point.
- `docs/assets/` contains the graph data, route search, map interaction code, and stylesheet.
- `materials/` is a local, Git-ignored folder for the source ZIP and course PDF.

## How it works

`docs/assets/graph.js` contains the data from `graph.json` in `route-finder.zip`. The map uses the original coordinates and stops each road short of the receiving circle so its arrowhead is visible.

`docs/assets/search.js` uses A*. Its estimate is the fewest roads still needed (found by counting hops backward from the destination) multiplied by the cheapest road time. This can never overestimate the remaining travel time. The backward pass estimates cost; it does not add reverse roads. To recover the route, follow the saved roads back from the destination, then reverse that list.

## Checks

| Search | Expected result |
| --- | --- |
| A → B | A → F → G → B, 5 minutes |
| B → A | No route |
| G → G | G, 0 minutes |
| A → T | 34 minutes |
| T → A | No route |

After a successful search, select a new start and check that all old highlights disappear. **Clear route** should also remove the highlights and both selections.
