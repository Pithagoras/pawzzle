export type GeometryStrength = 1 | 2;

export function experimentalGrowth(
  size: number,
  regions: readonly number[],
  seeds: readonly number[],
  suppressBlocks: boolean,
  multipleFronts: boolean,
  strength: GeometryStrength,
) {
  const rows = seeds.map((cell) => 1 << Math.floor(cell / size));
  const columns = seeds.map((cell) => 1 << (cell % size));
  const last = [...seeds];
  const at = (x: number, y: number) =>
    x >= 0 && x < size && y >= 0 && y < size ? regions[y * size + x] : -1;

  return {
    probability(cell: number, region: number) {
      const x = cell % size;
      const y = Math.floor(cell / size);
      const sides = [at(x - 1, y), at(x + 1, y), at(x, y - 1), at(x, y + 1)];
      const inside = sides.filter((side) => side === region).length;
      let penalty = 0;
      if (suppressBlocks) {
        let squares = 0;
        for (const dx of [-1, 1]) {
          for (const dy of [-1, 1]) {
            if (
              at(x + dx, y) === region &&
              at(x, y + dy) === region &&
              at(x + dx, y + dy) === region
            )
              squares++;
          }
        }
        penalty = 2 * squares + 0.35 * (inside - 1);
      }
      let front = 1;
      if (multipleFronts) {
        const newAxis = !(rows[region] & (1 << y)) || !(columns[region] & (1 << x));
        const recent = last[region];
        const distance = Math.abs(x - (recent % size)) + Math.abs(y - Math.floor(recent / size));
        const touchesOther = sides.some((side) => side !== -1 && side !== region);
        const preferred = (Number(newAxis) + Number(distance >= 3) + Number(touchesOther)) / 3;
        front = 1 - (strength === 1 ? 0.45 : 0.7) * (1 - preferred);
      }
      return front / (1 + strength * penalty);
    },
    placed(cell: number, region: number) {
      rows[region] |= 1 << Math.floor(cell / size);
      columns[region] |= 1 << (cell % size);
      last[region] = cell;
    },
  };
}
