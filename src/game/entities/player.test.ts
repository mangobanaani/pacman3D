import { hasComponent } from 'bitecs';
import { createEcsWorld } from '../ecs';
import { createPlayerEntity } from './player';
import { DesiredDirection, Direction, Player, Position, Speed } from '../components';

test('createPlayerEntity registers player with defaults', () => {
  const world = createEcsWorld();
  const player = createPlayerEntity(world, { x: 1, z: 2, speed: 2 });

  expect(hasComponent(world, player, Player)).toBe(true);
  expect(Position.x[player]).toBe(1);
  expect(Position.z[player]).toBe(2);
  expect(Direction.x[player]).toBe(1);
  expect(Direction.z[player]).toBe(0);
  expect(DesiredDirection.x[player]).toBe(1);
  expect(DesiredDirection.z[player]).toBe(0);
  expect(Speed.value[player]).toBe(2);
});
