export interface Point {
  x: number;
  y: number;
}

export interface Bounds {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

export function contains(bounds: Bounds, point: Point) {
  return (
    point.x >= bounds.left &&
    point.x < bounds.right &&
    point.y >= bounds.top &&
    point.y < bounds.bottom
  );
}

// Clip the segment against each axis of the cell. A corner-only contact
// has no length inside the cell and does not paint it.
export function crossesCell(from: Point, to: Point, bounds: Bounds) {
  if (contains(bounds, from) || contains(bounds, to)) return true;

  let enter = 0;
  let exit = 1;
  for (const [start, end, lower, upper] of [
    [from.x, to.x, bounds.left, bounds.right],
    [from.y, to.y, bounds.top, bounds.bottom],
  ]) {
    const delta = end - start;
    if (delta === 0) {
      if (start < lower || start >= upper) return false;
      continue;
    }

    const near = (lower - start) / delta;
    const far = (upper - start) / delta;
    enter = Math.max(enter, Math.min(near, far));
    exit = Math.min(exit, Math.max(near, far));
    if (enter >= exit) return false;
  }
  return true;
}
