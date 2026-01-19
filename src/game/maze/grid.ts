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
  return { x: Math.round(pos.x), z: Math.round(pos.z) };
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
