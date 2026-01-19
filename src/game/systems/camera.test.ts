import { vi } from 'vitest';
import { createEcsWorld } from '../ecs';
import { createPlayerEntity } from '../entities/player';
import { Direction, Position } from '../components';
import { createCameraSystem } from './camera';

class CameraStub {
  position = { set: vi.fn() };
  lookAt = vi.fn();
}

test('camera system sets camera position based on player', () => {
  const ecs = createEcsWorld();
  const player = createPlayerEntity(ecs, { x: 0, z: 0, speed: 2 });
  Position.x[player] = 0;
  Position.z[player] = 0;
  Direction.x[player] = 0;
  Direction.z[player] = 1;

  const camera = new CameraStub();
  const step = createCameraSystem(camera, ecs, player, { distance: 5, height: 10 });
  step();

  expect(camera.position.set).toHaveBeenCalledWith(0, 10, -5);
  expect(camera.lookAt).toHaveBeenCalledWith(0, 0, 0);
});
