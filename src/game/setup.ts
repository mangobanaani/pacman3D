import { MAZE_LAYOUT } from './maze/layout';
import { createPhysicsWorld } from './physics/world';
import { createPlayerBody } from './physics/player';
import { createEcsWorld } from './ecs';
import { createPlayerEntity } from './entities/player';
import { createMovementSystem } from './systems/movement';
import { createCameraSystem } from './systems/camera';
import { DesiredDirection } from './components';

type CameraLike = {
  position: { set: (x: number, y: number, z: number) => void };
  lookAt: (x: number, y: number, z: number) => void;
};

export async function initGameSystems(camera?: CameraLike) {
  const ecs = createEcsWorld();
  const { world, walls } = await createPhysicsWorld(MAZE_LAYOUT);
  const playerBody = createPlayerBody(world, { x: 1, y: 0, z: 1 });
  const player = createPlayerEntity(ecs, { x: 1, z: 1, speed: 2 });
  const bodies = new Map([[player, playerBody]]);

  const move = createMovementSystem({
    ecs,
    world,
    layout: MAZE_LAYOUT,
    bodies,
    snapThreshold: 0.2,
  });
  const cam = camera ? createCameraSystem(camera, ecs, player) : null;

  return {
    world,
    walls,
    player,
    update() {
      move();
      cam?.();
    },
    setDesiredDir(dir: { x: number; z: number }) {
      DesiredDirection.x[player] = dir.x;
      DesiredDirection.z[player] = dir.z;
    },
  };
}
