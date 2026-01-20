import { query } from 'bitecs';
import type { World } from 'bitecs';
import { Direction, Ghost, Position, Speed } from '../components';
import { toGrid, getWalkableDirs } from '../maze/grid';

const FRAME_DT = 1 / 60;
const BUMP_DISTANCE = 0.5; // Distance at which ghosts bump each other

type GhostMovementState = {
  ecs: World;
  layout: string[];
};

export function createGhostMovementSystem(state: GhostMovementState) {
  let layout = state.layout;

  const step = () => {
    // Copy entity list since bitecs query returns a live view
    const entities = [...query(state.ecs, [Ghost, Direction, Speed])];

    // Check ghost-ghost collisions - only when very close
    const needsNewDir = new Set<number>();
    for (let i = 0; i < entities.length; i++) {
      for (let j = i + 1; j < entities.length; j++) {
        const e1 = entities[i];
        const e2 = entities[j];
        const dx = Position.x[e1] - Position.x[e2];
        const dz = Position.z[e1] - Position.z[e2];
        const dist = Math.sqrt(dx * dx + dz * dz);
        if (dist < BUMP_DISTANCE) {
          needsNewDir.add(e1);
          needsNewDir.add(e2);
        }
      }
    }

    for (const entity of entities) {
      const speed = Speed.value[entity];
      if (!speed) continue; // Skip if no speed set

      const pos = { x: Position.x[entity], z: Position.z[entity] };
      const dir = { x: Direction.x[entity], z: Direction.z[entity] };

      const grid = toGrid(pos);
      const centerX = grid.x + 0.5;
      const centerZ = grid.z + 0.5;

      // Check if at center of cell (decision point)
      const distFromCenter = Math.abs(pos.x - centerX) + Math.abs(pos.z - centerZ);
      const atCenter = distFromCenter < 0.1;

      // Is ghost stationary?
      const isStopped = dir.x === 0 && dir.z === 0;

      // Get all walkable directions from this cell
      const walkable = getWalkableDirs(layout, grid);

      if (walkable.length > 0 && (atCenter || isStopped)) {
        // Check if current direction is still valid
        const canContinue = walkable.some(d => d.x === dir.x && d.z === dir.z);

        // Need to pick new direction if: stopped, hit wall, or bumped another ghost
        const mustChangeDir = isStopped || !canContinue || (atCenter && needsNewDir.has(entity));

        if (mustChangeDir) {
          // Filter out reverse direction (ghosts don't turn back unless forced)
          const reverseDir = { x: -dir.x, z: -dir.z };
          let choices = walkable.filter(d => d.x !== reverseDir.x || d.z !== reverseDir.z);

          // If no choices except reverse, allow reverse
          if (choices.length === 0) {
            choices = walkable;
          }

          if (choices.length > 0) {
            const newDir = choices[Math.floor(Math.random() * choices.length)];
            Direction.x[entity] = newDir.x;
            Direction.z[entity] = newDir.z;
          }
        }

        // Snap to center for clean movement
        Position.x[entity] = centerX;
        Position.z[entity] = centerZ;
      }

      // Move in current direction
      const currentDir = { x: Direction.x[entity], z: Direction.z[entity] };
      Position.x[entity] += currentDir.x * speed * FRAME_DT;
      Position.z[entity] += currentDir.z * speed * FRAME_DT;
    }
  };

  step.setLayout = (newLayout: string[]) => {
    layout = newLayout;
  };

  return step;
}
