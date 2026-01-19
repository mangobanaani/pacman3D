import { initGameSystems } from './setup';

test('initGameSystems creates a physics world with colliders', async () => {
  const { world, player, update, setDesiredDir } = await initGameSystems();
  expect(world.colliders.len()).toBeGreaterThan(0);
  expect(player).toBeDefined();
  expect(typeof update).toBe('function');
  expect(typeof setDesiredDir).toBe('function');
});
