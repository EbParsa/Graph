function makeRouteFinder({ nodes, edges }) {
  const outgoing = new Map(nodes.map(({ id }) => [id, []]));
  const incoming = new Map(nodes.map(({ id }) => [id, []]));
  const cheapestRoad = Math.min(...edges.map(({ weight }) => weight));
  for (const edge of edges) {
    outgoing.get(edge.from).push(edge);
    incoming.get(edge.to).push(edge.from);
  }

  function minimumHops(destination) {
    const hops = new Map([[destination, 0]]);
    const queue = [destination];
    for (const stop of queue) {
      for (const previous of incoming.get(stop)) {
        if (hops.has(previous)) continue;
        hops.set(previous, hops.get(stop) + 1);
        queue.push(previous);
      }
    }
    return hops;
  }

  return function findRoute(start, destination) {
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
        return { roads, stops: [start, ...roads.map(({ to }) => to)], minutes: minutes.get(destination) };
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
