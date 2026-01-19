import type RAPIER from '@dimforge/rapier3d-compat';
import { snapTurn } from '../movement/junction';
import type { Dir } from '../maze/grid';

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

  body.setTranslation({ x: snapped.pos.x, y: pos.y, z: snapped.pos.z }, true);
  body.setLinvel({ x: snapped.dir.x * speed, y: 0, z: snapped.dir.z * speed }, true);
  return snapped.dir;
}
