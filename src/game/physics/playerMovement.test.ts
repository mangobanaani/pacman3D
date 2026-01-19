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
  const body = createPlayerBody(world, { x: 2.05, y: 0, z: 2.05 });

  const dir = steerPlayer(body, layout, { x: 1, z: 0 }, { x: 0, z: -1 }, 2, 0.2);
  const vel = body.linvel();

  expect(dir).toEqual({ x: 0, z: -1 });
  expect(vel.x).toBeCloseTo(0, 3);
  expect(vel.z).toBeCloseTo(-2, 3);
});
