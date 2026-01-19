export type WallCollider = { x: number; z: number; w: number; h: number };

export function buildWallColliders(layout: string[]): WallCollider[] {
  const walls: WallCollider[] = [];
  for (let r = 0; r < layout.length; r++) {
    for (let c = 0; c < layout[r].length; c++) {
      if (layout[r][c] === '#') {
        walls.push({ x: c, z: r, w: 1, h: 1 });
      }
    }
  }
  return walls;
}
