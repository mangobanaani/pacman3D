import type RAPIER from '@dimforge/rapier3d-compat';
import { snapTurn } from '../movement/junction';
import type { Dir } from '../maze/grid';

const FRAME_DT = 1 / 60; // Fixed timestep

export function steerPlayer(
  body: RAPIER.RigidBody,
  layout: string[],
  currentDir: Dir,
  desiredDir: Dir,
  speed: number,
  snapThreshold = 0.2
) {
  const pos = body.translation();
  const snapped = snapTurn(
    layout,
    { x: pos.x, z: pos.z },
    currentDir,
    desiredDir,
    snapThreshold
  );

  // For kinematic body: compute next position directly
  const nextX = snapped.pos.x + snapped.dir.x * speed * FRAME_DT;
  const nextZ = snapped.pos.z + snapped.dir.z * speed * FRAME_DT;

  body.setNextKinematicTranslation({ x: nextX, y: pos.y, z: nextZ });
  return snapped.dir;
}
