export function orthogonalNeighbors(size: number) {
  return Array.from({ length: size ** 2 }, (_, cell) => {
    const column = cell % size;
    return [
      cell - size,
      cell + size,
      column > 0 ? cell - 1 : -1,
      column + 1 < size ? cell + 1 : -1,
    ].filter((neighbor) => neighbor >= 0 && neighbor < size ** 2);
  });
}

export function repairRegions(
  regions: number[],
  sizes: number[],
  anchors: number[],
  witnesses: readonly [number[], number[]],
  neighbors: number[][],
  seen: Set<string>,
  random: () => number,
  spend: () => boolean,
) {
  const moves = new Map<number, Set<number>>();
  for (const witness of witnesses) {
    for (const cell of witness) {
      if (anchors.includes(cell)) continue;
      for (const neighbor of neighbors[cell]) {
        const destination = regions[neighbor];
        if (regions[cell] === destination) continue;
        const destinations = moves.get(cell) ?? new Set<number>();
        destinations.add(destination);
        moves.set(cell, destinations);
      }
    }
  }

  const withoutSingleton: { cell: number; destination: number }[] = [];
  const createsSingleton: typeof withoutSingleton = [];
  for (const [cell, destinations] of moves) {
    const list = sizes[regions[cell]] > 2 ? withoutSingleton : createsSingleton;
    for (const destination of destinations) list.push({ cell, destination });
  }
  for (const list of [withoutSingleton, createsSingleton]) {
    while (list.length) {
      if (!spend()) return false;
      const index = Math.floor(random() * list.length);
      const { cell, destination } = list[index];
      list[index] = list[list.length - 1];
      list.pop();
      const source = regions[cell];
      const visited = new Set([anchors[source]]);
      for (const connected of visited) {
        for (const neighbor of neighbors[connected]) {
          if (neighbor !== cell && regions[neighbor] === source) visited.add(neighbor);
        }
      }
      if (visited.size !== sizes[source] - 1) continue;
      regions[cell] = destination;
      const key = regions.join(',');
      if (seen.has(key)) {
        regions[cell] = source;
        continue;
      }
      // Region labels are fixed by their anchors throughout this repair chain.
      seen.add(key);
      sizes[source]--;
      sizes[destination]++;
      return true;
    }
  }
  return false;
}
