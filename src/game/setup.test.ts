import { initGameSystems } from './setup';

test('initGameSystems creates game systems', async () => {
  const { player, update, setDesiredDir } = await initGameSystems();
  expect(player).toBeDefined();
  expect(typeof update).toBe('function');
  expect(typeof setDesiredDir).toBe('function');
});
