import { addComponent, addEntity } from 'bitecs';
import type { World } from 'bitecs';
import { Direction, Ghost, Position, Speed } from '../components';
import { getWalkableDirs, toGrid } from '../maze/grid';

export function createGhostEntity(
  world: World,
  options: { x: number; z: number; speed: number },
  layout?: string[]
) {
  const entity = addEntity(world);
  addComponent(world, entity, Ghost);
  addComponent(world, entity, Position);
  addComponent(world, entity, Direction);
  addComponent(world, entity, Speed);

  // Snap to cell center
  const grid = toGrid({ x: options.x, z: options.z });
  Position.x[entity] = grid.x + 0.5;
  Position.z[entity] = grid.z + 0.5;

  // Start with a valid random direction
  let dx = 0, dz = 0;
  if (layout) {
    const walkable = getWalkableDirs(layout, grid);
    if (walkable.length > 0) {
      const dir = walkable[Math.floor(Math.random() * walkable.length)];
      dx = dir.x;
      dz = dir.z;
    }
  }
  Direction.x[entity] = dx;
  Direction.z[entity] = dz;
  Speed.value[entity] = options.speed;

  return entity;
}
