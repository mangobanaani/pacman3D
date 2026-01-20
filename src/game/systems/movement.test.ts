import { createEcsWorld } from '../ecs';
import { createPlayerEntity } from '../entities/player';
import { DesiredDirection, Direction, Position } from '../components';
import { createMovementSystem } from './movement';

const layout = [
  '#####',
  '#...#',
  '#...#',
  '#...#',
  '#####'
];

test('movement system steers player and updates direction', () => {
  const ecs = createEcsWorld();
  const player = createPlayerEntity(ecs, { x: 2.55, z: 2.55, speed: 2 });
  DesiredDirection.x[player] = 0;
  DesiredDirection.z[player] = -1;

  const step = createMovementSystem({ ecs, layout, snapThreshold: 0.2 });
  step();

  expect(Direction.x[player]).toBe(0);
  expect(Direction.z[player]).toBe(-1);
  // After step, player should have moved north (z decreased)
  expect(Position.z[player]).toBeLessThan(2.55);
});
