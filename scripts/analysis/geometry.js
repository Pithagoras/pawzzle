export function distribution(values) {
  const ordered = [...values].sort((a, b) => a - b);
  const n = ordered.length;
  if (!n) return null;
  const rank = (p) => ordered[Math.ceil(p * n) - 1];
  const mean = ordered.reduce((sum, value) => sum + value, 0) / n;
  return {
    n,
    min: ordered[0],
    mean,
    median: (ordered[Math.floor((n - 1) / 2)] + ordered[Math.floor(n / 2)]) / 2,
    sd: Math.sqrt(ordered.reduce((sum, value) => sum + (value - mean) ** 2, 0) / n),
    p05: rank(0.05),
    p95: rank(0.95),
    max: ordered.at(-1),
  };
}

function walk(graph, source, blocked) {
  const distance = new Map([[source, 0]]);
  for (const [vertex, depth] of distance) {
    for (const neighbor of graph.get(vertex)) {
      if (neighbor !== blocked && !distance.has(neighbor)) distance.set(neighbor, depth + 1);
    }
  }
  return distance;
}

export function regionGeometry(cells) {
  const key = (x, y) => x + ',' + y;
  const graph = new Map(cells.map(([x, y]) => [key(x, y), []]));
  if (!graph.size || graph.size !== cells.length) throw new Error('Regione vuota o con duplicati');
  const inside = (x, y) => graph.has(key(x, y));
  for (const [x, y] of cells) {
    graph.set(
      key(x, y),
      [
        [x - 1, y],
        [x + 1, y],
        [x, y - 1],
        [x, y + 1],
      ]
        .filter(([a, b]) => inside(a, b))
        .map(([a, b]) => key(a, b)),
    );
  }
  const area = graph.size;
  if (walk(graph, graph.keys().next().value).size !== area) throw new Error('Regione disconnessa');
  const xs = cells.map(([x]) => x);
  const ys = cells.map(([, y]) => y);
  const width = Math.max(...xs) - Math.min(...xs) + 1;
  const height = Math.max(...ys) - Math.min(...ys) + 1;
  const degrees = [...graph.values()].map((neighbors) => neighbors.length);
  const perimeter = degrees.reduce((sum, degree) => sum + 4 - degree, 0);
  let squares = 0,
    rectangle = 1,
    diameter = 0,
    articulations = 0,
    appendages = 0;
  let rowSegments = 0,
    columnSegments = 0;
  for (const [x, y] of cells) {
    rowSegments += Number(!inside(x - 1, y));
    columnSegments += Number(!inside(x, y - 1));
    squares += Number(inside(x + 1, y) && inside(x, y + 1) && inside(x + 1, y + 1));
    let span = width;
    for (let bottom = y; bottom < y + height && span > 0; bottom++) {
      let run = 0;
      while (run < span && inside(x + run, bottom)) run++;
      span = run;
      rectangle = Math.max(rectangle, span * (bottom - y + 1));
    }
    const vertex = key(x, y);
    diameter = Math.max(diameter, ...walk(graph, vertex).values());
    const neighbors = graph.get(vertex);
    if (neighbors.length < 2) continue;
    const visited = new Set([vertex]);
    const components = [];
    for (const neighbor of neighbors) {
      if (visited.has(neighbor)) continue;
      const component = walk(graph, neighbor, vertex);
      components.push(component.size);
      for (const member of component.keys()) visited.add(member);
    }
    if (components.length > 1) {
      articulations++;
      appendages += components.filter((count) => count <= 2).length;
    }
  }
  const corridors = cells.filter(
    ([x, y]) =>
      (inside(x - 1, y) && inside(x + 1, y) && !inside(x, y - 1) && !inside(x, y + 1)) ||
      (inside(x, y - 1) && inside(x, y + 1) && !inside(x - 1, y) && !inside(x + 1, y)),
  ).length;
  return {
    area,
    perimeter,
    compactness: (16 * area) / perimeter ** 2,
    fill: area / (width * height),
    squares,
    rectangle,
    terminals: degrees.filter((d) => d === 1).length,
    junctions: degrees.filter((d) => d >= 3).length,
    articulations,
    diameter,
    corridors,
    appendages,
    rows: new Set(ys).size,
    columns: new Set(xs).size,
    rowSegments,
    columnSegments,
  };
}

export function boardGeometry({ size, regions }) {
  const cells = Array.from({ length: size }, () => []);
  const interfaces = Array.from({ length: size }, () => new Map());
  for (const [index, region] of regions.entries()) {
    const x = index % size,
      y = Math.floor(index / size);
    cells[region].push([x, y]);
    for (const neighbor of [x + 1 < size ? index + 1 : -1, y + 1 < size ? index + size : -1]) {
      const other = regions[neighbor];
      if (neighbor < 0 || other === region) continue;
      interfaces[region].set(other, (interfaces[region].get(other) ?? 0) + 1);
      interfaces[other].set(region, (interfaces[other].get(region) ?? 0) + 1);
    }
  }
  const perRegion = cells.map((points, id) => ({
    ...regionGeometry(points),
    neighbors: interfaces[id].size,
    interfaceLength: [...interfaces[id].values()].reduce((a, b) => a + b, 0),
  }));
  const mean = (fn) => perRegion.reduce((sum, region) => sum + fn(region), 0) / size;
  return {
    perRegion,
    interfaceLengths: interfaces.flatMap((partners, id) =>
      [...partners.entries()].filter(([other]) => other > id).map(([, length]) => length),
    ),
    metrics: {
      areaMin: Math.min(...perRegion.map((r) => r.area)),
      areaMax: Math.max(...perRegion.map((r) => r.area)),
      areaSd: distribution(perRegion.map((r) => r.area)).sd,
      singletonShare: mean((r) => Number(r.area === 1)),
      largeShare: mean((r) => Number(r.area >= 2 * size)),
      compactness: mean((r) => r.compactness),
      boundingFill: mean((r) => r.fill),
      squareDensity: mean((r) => r.squares / r.area),
      rectangleShare: mean((r) => r.rectangle / r.area),
      terminalShare: mean((r) => r.terminals / r.area),
      junctionShare: mean((r) => r.junctions / r.area),
      articulationShare: mean((r) => r.articulations / r.area),
      diameter: mean((r) => r.diameter / Math.max(1, r.area - 1)),
      corridorShare: mean((r) => r.corridors / r.area),
      appendageShare: mean((r) => r.appendages / r.area),
      span: mean((r) => (r.rows + r.columns) / (2 * size)),
      neighbors: mean((r) => r.neighbors / Math.max(1, size - 1)),
      boundaryShare:
        perRegion.reduce((sum, r) => sum + r.interfaceLength, 0) / (4 * size * (size - 1)),
      segments: mean((r) => (r.rowSegments + r.columnSegments) / (r.rows + r.columns)),
    },
  };
}
