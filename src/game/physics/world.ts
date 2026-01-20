import { initRapier } from './rapier';
import { buildWallColliders } from './colliders';

export async function createPhysicsWorld(layout: string[]) {
  const RAPIER = await initRapier();
  const world = new RAPIER.World({ x: 0, y: -9.81, z: 0 });

  const walls = buildWallColliders(layout);
  for (const wall of walls) {
    const desc = RAPIER.ColliderDesc.cuboid(wall.w / 2, 0.5, wall.h / 2);
    desc.setTranslation(wall.x + 0.5, 0.5, wall.z + 0.5);
    world.createCollider(desc);
  }

  return { world, walls };
}
