import { isWalkable, toGrid } from '../maze/grid';
import type { Dir, GridPos } from '../maze/grid';

export function snapTurn(
  layout: string[],
  pos: { x: number; z: number },
  currentDir: Dir,
  desiredDir: Dir,
  threshold = 0.2
) {
  const grid = toGrid(pos);
  const dx = Math.abs(pos.x - grid.x);
  const dz = Math.abs(pos.z - grid.z);
  if (dx > threshold || dz > threshold) {
    return { pos, dir: currentDir };
  }

  const wantsMove = desiredDir.x !== 0 || desiredDir.z !== 0;
  if (!wantsMove) {
    return { pos: { x: grid.x, z: grid.z }, dir: currentDir };
  }

  const next: GridPos = { x: grid.x + desiredDir.x, z: grid.z + desiredDir.z };
  if (!isWalkable(layout, next.x, next.z)) {
    return { pos: { x: grid.x, z: grid.z }, dir: currentDir };
  }

  return { pos: { x: grid.x, z: grid.z }, dir: desiredDir };
}
