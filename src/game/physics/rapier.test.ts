import { initRapier } from './rapier';

test('initRapier returns a Rapier module with World', async () => {
  const RAPIER = await initRapier();
  expect(RAPIER.World).toBeDefined();
  expect(RAPIER.ColliderDesc).toBeDefined();
});
