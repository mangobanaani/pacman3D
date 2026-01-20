import RAPIER from '@dimforge/rapier3d-compat';

export function createPlayerBody(
  world: RAPIER.World,
  pos: { x: number; y: number; z: number }
): RAPIER.RigidBody {
  // Use kinematic body - we control position directly via grid-based movement
  const bodyDesc = RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(pos.x, pos.y, pos.z);
  const body = world.createRigidBody(bodyDesc);

  const colliderDesc = RAPIER.ColliderDesc.ball(0.4);
  world.createCollider(colliderDesc, body);

  return body;
}
