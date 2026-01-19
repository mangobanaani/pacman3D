import { MAZE_LAYOUT } from './maze/layout';
import { createPhysicsWorld } from './physics/world';

export async function initGameSystems() {
  return createPhysicsWorld(MAZE_LAYOUT);
}
