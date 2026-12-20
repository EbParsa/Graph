const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const rootDir = path.resolve(__dirname, '..');
const graphSource = fs.readFileSync(path.join(rootDir, 'docs', 'assets', 'graph.js'), 'utf8');
const searchSource = fs.readFileSync(path.join(rootDir, 'docs', 'assets', 'search.js'), 'utf8');

const { graph, makeRouteFinder } = new Function(
  `${graphSource}\n${searchSource}\nreturn { graph, makeRouteFinder };`,
)();

// 1. Verify graph integrity against Session 4 requirements
assert.equal(graph.directed, true, 'graph must be directed');
assert.equal(graph.unit, 'minutes', 'graph unit must be minutes');
assert.equal(graph.nodes.length, 20, 'graph must have 20 nodes');
assert.equal(graph.edges.length, 31, 'graph must have 31 edges');

const findRoute = makeRouteFinder(graph);

// 2. Session 4 & 5 required checks
const requiredChecks = [
  { from: 'A', to: 'B', stops: ['A', 'F', 'G', 'B'], minutes: 5 },
  { from: 'B', to: 'A', route: null },
  { from: 'G', to: 'G', stops: ['G'], minutes: 0 },
  {
    from: 'A',
    to: 'T',
    stops: ['A', 'F', 'G', 'B', 'C', 'D', 'E', 'J', 'O', 'S', 'T'],
    minutes: 34,
  },
  { from: 'T', to: 'A', route: null },
];

for (const check of requiredChecks) {
  const result = findRoute(check.from, check.to);
  if (check.route === null) {
    assert.equal(result, null, `expected no route from ${check.from} to ${check.to}`);
  } else {
    assert.ok(result, `expected route from ${check.from} to ${check.to}`);
    assert.deepEqual(result.stops, check.stops, `unexpected stops for ${check.from} -> ${check.to}`);
    assert.equal(result.minutes, check.minutes, `unexpected minutes for ${check.from} -> ${check.to}`);
    const weightSum = result.roads.reduce((sum, road) => sum + road.weight, 0);
    assert.equal(weightSum, result.minutes, `road weights must sum to total for ${check.from} -> ${check.to}`);
  }
}

// 3. Cross-check all 20 x 20 = 400 pairs against Dijkstra
function dijkstraMinutes(start, destination) {
  const outgoing = new Map(graph.nodes.map(({ id }) => [id, []]));
  for (const edge of graph.edges) outgoing.get(edge.from).push(edge);
  const dist = new Map([[start, 0]]);
  const unvisited = new Set(graph.nodes.map(({ id }) => id));
  while (unvisited.size) {
    let current = null;
    for (const id of unvisited) {
      if (current === null || (dist.get(id) ?? Infinity) < (dist.get(current) ?? Infinity)) {
        current = id;
      }
    }
    if ((dist.get(current) ?? Infinity) === Infinity) break;
    unvisited.delete(current);
    for (const edge of outgoing.get(current)) {
      const next = dist.get(current) + edge.weight;
      if (next < (dist.get(edge.to) ?? Infinity)) dist.set(edge.to, next);
    }
  }
  return dist.has(destination) ? dist.get(destination) : null;
}

let unreachableCount = 0;
for (const start of graph.nodes) {
  for (const destination of graph.nodes) {
    const result = findRoute(start.id, destination.id);
    const expected = dijkstraMinutes(start.id, destination.id);
    if (expected === null) unreachableCount += 1;
    assert.equal(
      result ? result.minutes : null,
      expected,
      `mismatch for ${start.id} -> ${destination.id}`,
    );
  }
}

// 4. Edge-case guards
assert.equal(findRoute('UNKNOWN', 'A'), null);
assert.equal(findRoute('A', 'UNKNOWN'), null);

const emptyFinder = makeRouteFinder({ nodes: [{ id: 'X' }, { id: 'Y' }], edges: [] });
assert.deepEqual(emptyFinder('X', 'X'), { roads: [], stops: ['X'], minutes: 0 });
assert.equal(emptyFinder('X', 'Y'), null);

assert.throws(
  () => makeRouteFinder({ nodes: [{ id: 'X' }, { id: 'Y' }], edges: [{ from: 'X', to: 'Y', weight: -1 }] }),
  RangeError,
);
assert.throws(
  () => makeRouteFinder({ nodes: [{ id: 'X' }], edges: [{ from: 'X', to: 'Z', weight: 1 }] }),
  Error,
);

console.log(`PASS: ${graph.nodes.length} nodes, ${graph.edges.length} edges, 400 pairs verified (${unreachableCount} unreachable), all guards passed.`);
