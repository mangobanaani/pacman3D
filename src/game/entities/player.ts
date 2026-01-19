import { addComponent, addEntity } from 'bitecs';
import type { World } from 'bitecs';
import { DesiredDirection, Direction, Player, Position, Speed } from '../components';

export function createPlayerEntity(
  world: World,
  options: { x: number; z: number; speed: number }
) {
  const entity = addEntity(world);
  addComponent(world, entity, Player);
  addComponent(world, entity, Position);
  addComponent(world, entity, Direction);
  addComponent(world, entity, DesiredDirection);
  addComponent(world, entity, Speed);

  Position.x[entity] = options.x;
  Position.z[entity] = options.z;
  Direction.x[entity] = 1;
  Direction.z[entity] = 0;
  DesiredDirection.x[entity] = 1;
  DesiredDirection.z[entity] = 0;
  Speed.value[entity] = options.speed;

  return entity;
}
