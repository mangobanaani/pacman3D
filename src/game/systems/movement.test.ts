import { createEcsWorld } from '../ecs';
import { createPlayerEntity } from '../entities/player';
import { DesiredDirection, Direction } from '../components';
import { createMovementSystem } from './movement';
import { initRapier } from '../physics/rapier';
import { createPlayerBody } from '../physics/player';

const layout = [
  '#####',
  '#...#',
  '#...#',
  '#...#',
  '#####'
];

test('movement system steers player and updates direction', async () => {
  const ecs = createEcsWorld();
  const player = createPlayerEntity(ecs, { x: 2, z: 2, speed: 2 });
  DesiredDirection.x[player] = 0;
  DesiredDirection.z[player] = -1;

  const RAPIER = await initRapier();
  const world = new RAPIER.World({ x: 0, y: 0, z: 0 });
  const body = createPlayerBody(world, { x: 2.05, y: 0, z: 2.05 });
  const bodies = new Map<number, RAPIER.RigidBody>([[player, body]]);

  const step = createMovementSystem({ ecs, world, layout, bodies, snapThreshold: 0.2 });
  step();

  expect(Direction.x[player]).toBe(0);
  expect(Direction.z[player]).toBe(-1);
  const vel = body.linvel();
  expect(vel.z).toBeCloseTo(-2, 3);
});
