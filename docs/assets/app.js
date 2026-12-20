const findRoute = makeRouteFinder(graph);
const places = new Map(graph.nodes.map((node) => [node.id, node]));
const roadGraphics = new Map();
const placeGraphics = new Map();
const roadsLayer = document.querySelector('#roads');
const weightsLayer = document.querySelector('#weights');
const placesLayer = document.querySelector('#places');
const startLabel = document.querySelector('#start');
const destinationLabel = document.querySelector('#destination');
const swapButton = document.querySelector('#swap');
const clearButton = document.querySelector('#clear');
const result = document.querySelector('#result');
const radius = 23;
const mapWidth = 960;
const rightEdgeThreshold = mapWidth - 130;
const labelOffsets = new Map([
  ['S', { x: 0, y: radius + 15, anchor: 'middle' }],
]);
let start = null;
let destination = null;

function svgElement(tag, attributes = {}, text = '') {
  const element = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
  if (text) element.textContent = text;
  return element;
}

for (const road of graph.edges) {
  const from = places.get(road.from);
  const to = places.get(road.to);
  const length = Math.hypot(to.x - from.x, to.y - from.y);
  const dx = (to.x - from.x) / length;
  const dy = (to.y - from.y) / length;
  const line = svgElement('line', {
    class: 'road',
    x1: from.x + dx * (radius + 2),
    y1: from.y + dy * (radius + 2),
    x2: to.x - dx * (radius + 10),
    y2: to.y - dy * (radius + 10),
  });
  const weight = svgElement('g', {
    class: 'weight',
    transform: `translate(${(from.x + to.x) / 2}, ${(from.y + to.y) / 2})`,
  });
  weight.append(svgElement('rect', { x: -12, y: -11, width: 24, height: 22, rx: 5 }));
  weight.append(svgElement('text', {}, String(road.weight)));
  roadsLayer.append(line);
  weightsLayer.append(weight);
  roadGraphics.set(road, [line, weight]);
}

for (const { id, name, x, y } of graph.nodes) {
  const alignLeft = x >= rightEdgeThreshold;
  const labelPosition = labelOffsets.get(id) ?? {
    x: alignLeft ? -(radius + 8) : radius + 8,
    y: -22,
    anchor: alignLeft ? 'end' : 'start',
  };
  const place = svgElement('g', {
    class: 'place',
    transform: `translate(${x}, ${y})`,
    role: 'button',
    tabindex: 0,
    'aria-label': `${id}: ${name}`,
  });
  place.append(svgElement('title', {}, name));
  place.append(svgElement('circle', { class: 'focus-ring', r: radius + 5 }));
  place.append(svgElement('circle', { class: 'node', r: radius }));
  place.append(svgElement('text', { class: 'id' }, id));
  place.append(svgElement('text', {
    class: 'name',
    x: labelPosition.x,
    y: labelPosition.y,
    style: `text-anchor: ${labelPosition.anchor}`,
  }, name));
  place.addEventListener('click', () => selectPlace(id));
  place.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    selectPlace(id);
  });
  placesLayer.append(place);
  placeGraphics.set(id, place);
}

function selectPlace(id) {
  if (start === null || destination !== null) {
    start = id;
    destination = null;
  } else {
    destination = id;
  }
  renderSelection();
}

function renderSelection() {
  startLabel.textContent = `Start: ${start === null ? '—' : `${start} · ${places.get(start).name}`}`;
  destinationLabel.textContent = `Destination: ${destination === null ? '—' : `${destination} · ${places.get(destination).name}`}`;
  swapButton.disabled = start === null || destination === null;
  clearButton.disabled = start === null && destination === null;

  for (const [id, place] of placeGraphics) {
    place.classList.toggle('start', id === start);
    place.classList.toggle('destination', id === destination);
  }

  const route = destination === null ? null : findRoute(start, destination);
  const highlighted = new Set(route?.roads);
  for (const [road, elements] of roadGraphics) {
    for (const element of elements) element.classList.toggle('route', highlighted.has(road));
  }

  if (start === null) result.textContent = 'Choose a starting place.';
  else if (destination === null) result.textContent = 'Choose a destination.';
  else if (!route) result.textContent = `No route from ${start} to ${destination}.`;
  else result.textContent = `${route.stops.join(' → ')} · ${route.minutes} minutes`;
}

swapButton.addEventListener('click', () => {
  if (start === null || destination === null) return;
  [start, destination] = [destination, start];
  renderSelection();
});

clearButton.addEventListener('click', () => {
  start = null;
  destination = null;
  renderSelection();
});

renderSelection();
