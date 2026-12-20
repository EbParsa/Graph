function makeRouteFinder({ nodes, edges }) {
  const outgoing = new Map(nodes.map(({ id }) => [id, []]));
  const incoming = new Map(nodes.map(({ id }) => [id, []]));

  let cheapestRoad = Infinity;
  for (const edge of edges) {
    if (!Number.isFinite(edge.weight) || edge.weight < 0) {
      throw new RangeError(`Invalid edge weight for ${edge.from} -> ${edge.to}: ${edge.weight}`);
    }
    if (!outgoing.has(edge.from) || !incoming.has(edge.to)) {
      throw new Error(`Edge references unknown node: ${edge.from} -> ${edge.to}`);
    }
    outgoing.get(edge.from).push(edge);
    incoming.get(edge.to).push(edge.from);
    if (edge.weight < cheapestRoad) cheapestRoad = edge.weight;
  }
  if (!Number.isFinite(cheapestRoad)) cheapestRoad = 0;

  function minimumHops(destination) {
    const hops = new Map([[destination, 0]]);
    const queue = [destination];
    for (let index = 0; index < queue.length; index += 1) {
      const stop = queue[index];
      const nextHops = hops.get(stop) + 1;
      for (const previous of incoming.get(stop)) {
        if (hops.has(previous)) continue;
        hops.set(previous, nextHops);
        queue.push(previous);
      }
    }
    return hops;
  }

  return function findRoute(start, destination) {
    if (!outgoing.has(start) || !incoming.has(destination)) return null;
    if (start === destination) return { roads: [], stops: [start], minutes: 0 };

    const hops = minimumHops(destination);
    if (!hops.has(start)) return null;

    const open = new Set([start]);
    const minutes = new Map([[start, 0]]);
    const previousRoad = new Map();
    const estimate = (stop) => minutes.get(stop) + hops.get(stop) * cheapestRoad;

    while (open.size) {
      let current = null;
      for (const stop of open) {
        if (current === null || estimate(stop) < estimate(current)) current = stop;
      }
      if (current === destination) {
        const roads = [];
        for (let stop = destination; stop !== start;) {
          const road = previousRoad.get(stop);
          roads.push(road);
          stop = road.from;
        }
        roads.reverse();
        return {
          roads,
          stops: [start, ...roads.map(({ to }) => to)],
          minutes: minutes.get(destination),
        };
      }

      open.delete(current);
      for (const road of outgoing.get(current)) {
        if (!hops.has(road.to)) continue;
        const travelTime = minutes.get(current) + road.weight;
        if (travelTime >= (minutes.get(road.to) ?? Infinity)) continue;
        minutes.set(road.to, travelTime);
        previousRoad.set(road.to, road);
        open.add(road.to);
      }
    }
    return null;
  };
}
