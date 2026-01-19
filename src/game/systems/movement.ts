import { query } from 'bitecs';
import type { World } from 'bitecs';
import type RAPIER from '@dimforge/rapier3d-compat';
import { DesiredDirection, Direction, Player, Position, Speed } from '../components';
import { steerPlayer } from '../physics/playerMovement';

type MovementState = {
  ecs: World;
  world: RAPIER.World;
  layout: string[];
  bodies: Map<number, RAPIER.RigidBody>;
  snapThreshold?: number;
};

export function createMovementSystem(state: MovementState) {
  const snapThreshold = state.snapThreshold ?? 0.2;

  return () => {
    const entities = query(state.ecs, [Player, Direction, DesiredDirection, Speed]);
    for (const entity of entities) {
      const body = state.bodies.get(entity);
      if (!body) continue;
      const currentDir = { x: Direction.x[entity], z: Direction.z[entity] };
      const desiredDir = { x: DesiredDirection.x[entity], z: DesiredDirection.z[entity] };
      const speed = Speed.value[entity];
      const nextDir = steerPlayer(
        body,
        state.layout,
        currentDir,
        desiredDir,
        speed,
        snapThreshold
      );
      Direction.x[entity] = nextDir.x;
      Direction.z[entity] = nextDir.z;
      const pos = body.translation();
      Position.x[entity] = pos.x;
      Position.z[entity] = pos.z;
    }
    state.world.step();
  };
}
