import { query } from 'bitecs';
import type { World } from 'bitecs';
import { DesiredDirection, Direction, Player, Position, Speed } from '../components';
import { snapTurn } from '../movement/junction';
import { isWalkable, toGrid } from '../maze/grid';

const FRAME_DT = 1 / 60;
const INPUT_BUFFER_MS = 300; // Remember input for 300ms
const WALL_MARGIN = 0.4; // Keep player this far from wall edges

type BufferedInput = {
  dir: { x: number; z: number };
  time: number;
};

type MovementState = {
  ecs: World;
  layout: string[];
  snapThreshold?: number;
};

// Clamp position to stay within walkable areas (emergency fallback only)
function clampToWalkable(layout: string[], x: number, z: number): { x: number; z: number } {
  const gridX = Math.floor(x);
  const gridZ = Math.floor(z);

  // Check if current grid cell is walkable
  if (!isWalkable(layout, gridX, gridZ)) {
    // We're in a wall! Find nearest walkable cell
    for (const [dx, dz] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) {
      if (isWalkable(layout, gridX + dx, gridZ + dz)) {
        return { x: gridX + dx + 0.5, z: gridZ + dz + 0.5 };
      }
    }
  }

  // No wall margin clamping - let snapTurn handle wall stops cleanly
  return { x, z };
}

export function createMovementSystem(state: MovementState) {
  const snapThreshold = state.snapThreshold ?? 0.2;
  const inputBuffer = new Map<number, BufferedInput>();
  let layout = state.layout;

  const step = () => {
    const now = performance.now();
    const entities = query(state.ecs, [Player, Direction, DesiredDirection, Speed]);

    for (const entity of entities) {
      const speed = Speed.value[entity];

      // Sub-step for high speeds to maintain turning accuracy
      const substeps = speed > 5 ? Math.ceil(speed / 5) : 1;
      const subDt = FRAME_DT / substeps;

      for (let s = 0; s < substeps; s++) {
        const pos = { x: Position.x[entity], z: Position.z[entity] };
        const currentDir = { x: Direction.x[entity], z: Direction.z[entity] };
        const desiredDir = { x: DesiredDirection.x[entity], z: DesiredDirection.z[entity] };

        // Buffer new input if direction changed (only on first substep)
        if (s === 0 && (desiredDir.x !== 0 || desiredDir.z !== 0)) {
          const buffered = inputBuffer.get(entity);
          if (!buffered || buffered.dir.x !== desiredDir.x || buffered.dir.z !== desiredDir.z) {
            inputBuffer.set(entity, { dir: { ...desiredDir }, time: now });
          }
        }

        // Get buffered direction if still valid
        let tryDir = desiredDir;
        const buffered = inputBuffer.get(entity);
        if (buffered && (now - buffered.time) < INPUT_BUFFER_MS) {
          // Check if buffered direction would work from current grid cell
          const grid = toGrid(pos);
          const nextGrid = { x: grid.x + buffered.dir.x, z: grid.z + buffered.dir.z };
          if (isWalkable(layout, nextGrid.x, nextGrid.z)) {
            tryDir = buffered.dir;
          }
        }

        const result = snapTurn(layout, pos, currentDir, tryDir, snapThreshold);

        // Clear buffer if we successfully turned in that direction
        if (buffered && result.dir.x === buffered.dir.x && result.dir.z === buffered.dir.z) {
          inputBuffer.delete(entity);
        }

        // Update direction
        Direction.x[entity] = result.dir.x;
        Direction.z[entity] = result.dir.z;

        // Move in the result direction
        let newX = result.pos.x + result.dir.x * speed * subDt;
        let newZ = result.pos.z + result.dir.z * speed * subDt;

        // Clamp to stay within walkable areas (prevent clipping into walls)
        const clamped = clampToWalkable(layout, newX, newZ);
        Position.x[entity] = clamped.x;
        Position.z[entity] = clamped.z;
      }
    }
  };

  step.setLayout = (newLayout: string[]) => {
    layout = newLayout;
  };

  step.getLayout = () => layout;

  return step;
}
