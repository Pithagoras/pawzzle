export function connectedRegions(size: number, regions: readonly number[]) {
  for (let region = 0; region < size; region++) {
    const seed = regions.indexOf(region);
    if (seed === -1) return false;
    const visited = new Set([seed]);
    for (const index of visited) {
      const row = Math.floor(index / size);
      const col = index % size;
      for (const neighbor of [
        row > 0 ? index - size : -1,
        row + 1 < size ? index + size : -1,
        col > 0 ? index - 1 : -1,
        col + 1 < size ? index + 1 : -1,
      ]) {
        if (regions[neighbor] === region) visited.add(neighbor);
      }
    }
    if (visited.size !== regions.filter((value) => value === region).length) return false;
  }
  return true;
}

export function enumerateSolutions(size: number, regions: readonly number[]) {
  // Enumerate placements from size and regions alone. Prune only prohibited placements.
  const found: number[][] = [];
  function search(paws: number[], columns: Set<number>, usedRegions: Set<number>) {
    const row = paws.length;
    if (row === size) {
      found.push(paws);
      return;
    }
    const previous = paws.at(-1);
    for (let column = 0; column < size; column++) {
      const index = row * size + column;
      const region = regions[index];
      if (columns.has(column) || usedRegions.has(region)) continue;
      if (previous !== undefined && Math.abs((previous % size) - column) <= 1) continue;
      search([...paws, index], new Set([...columns, column]), new Set([...usedRegions, region]));
    }
  }
  search([], new Set(), new Set());
  return found;
}
