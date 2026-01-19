import { initGameSystems } from './setup';

test('initGameSystems creates a physics world with colliders', async () => {
  const { world } = await initGameSystems();
  expect(world.colliders.len()).toBeGreaterThan(0);
});
