export type GridPos = { x: number; z: number };
export type Dir = { x: number; z: number };

export const CARDINAL_DIRS: Dir[] = [
  { x: 1, z: 0 },
  { x: -1, z: 0 },
  { x: 0, z: 1 },
  { x: 0, z: -1 }
];

export function isWalkable(layout: string[], x: number, z: number) {
  const row = layout[z];
  const ch = row?.[x] ?? '#';
  return ch !== '#';
}

export function toGrid(pos: { x: number; z: number }): GridPos {
  // Add small epsilon to handle floating point precision issues
  // (e.g., 1.9999999999 should map to grid 2, not 1)
  const EPSILON = 0.0001;
  return {
    x: Math.floor(pos.x + EPSILON),
    z: Math.floor(pos.z + EPSILON),
  };
}

export function toWorld(grid: GridPos) {
  return { x: grid.x, z: grid.z };
}

export function getWalkableDirs(layout: string[], grid: GridPos) {
  return CARDINAL_DIRS.filter((dir) =>
    isWalkable(layout, grid.x + dir.x, grid.z + dir.z)
  );
}

export function isJunction(layout: string[], grid: GridPos) {
  return getWalkableDirs(layout, grid).length >= 3;
}
