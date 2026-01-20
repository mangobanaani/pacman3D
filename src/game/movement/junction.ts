import { isWalkable, toGrid } from '../maze/grid';
import type { Dir, GridPos } from '../maze/grid';

export function snapTurn(
  layout: string[],
  pos: { x: number; z: number },
  currentDir: Dir,
  desiredDir: Dir,
  threshold = 0.3
) {
  const grid = toGrid(pos);
  const centerX = grid.x + 0.5;
  const centerZ = grid.z + 0.5;

  // Check what directions are valid from current cell
  const canGoDesired = (desiredDir.x !== 0 || desiredDir.z !== 0) &&
    isWalkable(layout, grid.x + desiredDir.x, grid.z + desiredDir.z);
  const canGoCurrent = (currentDir.x !== 0 || currentDir.z !== 0) &&
    isWalkable(layout, grid.x + currentDir.x, grid.z + currentDir.z);



  // Distance from center
  const dx = pos.x - centerX;
  const dz = pos.z - centerZ;
  const distFromCenter = Math.abs(dx) + Math.abs(dz);

  // If stopped, immediately go in desired direction if valid
  // Snap to center first to ensure clean movement from grid cell
  const isStopped = currentDir.x === 0 && currentDir.z === 0;
  const noInput = desiredDir.x === 0 && desiredDir.z === 0;

  if (isStopped && canGoDesired) {
    return { pos: { x: centerX, z: centerZ }, dir: desiredDir };
  }

  // If no input and near center, stop
  if (noInput && !isStopped && distFromCenter < threshold) {
    return { pos: { x: centerX, z: centerZ }, dir: { x: 0, z: 0 } };
  }

  // If trying to turn and near center, allow turn
  const isTurning = (desiredDir.x !== currentDir.x || desiredDir.z !== currentDir.z);
  if (isTurning && canGoDesired && distFromCenter < threshold) {
    return { pos: { x: centerX, z: centerZ }, dir: desiredDir };
  }

  // If heading toward wall, stop at center (regardless of position)
  if (!canGoCurrent && !isStopped) {
    if (canGoDesired) {
      return { pos: { x: centerX, z: centerZ }, dir: desiredDir };
    }
    return { pos: { x: centerX, z: centerZ }, dir: { x: 0, z: 0 } };
  }

  // Continue in current direction if valid
  if (canGoCurrent) {
    return { pos, dir: currentDir };
  }

  // Start moving in desired direction if valid (fallback)
  if (canGoDesired) {
    return { pos, dir: desiredDir };
  }

  // Can't move - stay in place
  return { pos, dir: { x: 0, z: 0 } };
}
