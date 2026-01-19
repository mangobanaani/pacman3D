import { MAZE_LAYOUT } from '../maze/layout';
import { buildWallColliders } from './colliders';
import { createPhysicsWorld } from './world';

test('createPhysicsWorld builds wall colliders in Rapier world', async () => {
  const { world } = await createPhysicsWorld(MAZE_LAYOUT);
  const expected = buildWallColliders(MAZE_LAYOUT).length;
  expect(world.colliders.len()).toBe(expected);
});
