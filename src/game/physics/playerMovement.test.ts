import { initRapier } from './rapier';
import { createPlayerBody } from './player';
import { steerPlayer } from './playerMovement';

const layout = [
  '#####',
  '#...#',
  '#...#',
  '#...#',
  '#####'
];

test('steerPlayer snaps and sets velocity toward desired direction', async () => {
  const RAPIER = await initRapier();
  const world = new RAPIER.World({ x: 0, y: 0, z: 0 });
  const body = createPlayerBody(world, { x: 2.55, y: 0, z: 2.55 });

  const dir = steerPlayer(body, layout, { x: 1, z: 0 }, { x: 0, z: -1 }, 2, 0.2);

  expect(dir).toEqual({ x: 0, z: -1 });

  // Step physics to apply kinematic movement
  world.step();
  const pos = body.translation();
  // Should have moved north (negative z) from snapped center (2.5, 2.5)
  expect(pos.x).toBeCloseTo(2.5, 2);
  expect(pos.z).toBeLessThan(2.5);
});
