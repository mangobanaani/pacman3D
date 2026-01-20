import { vi } from 'vitest';
import { createEcsWorld } from '../ecs';
import { createPlayerEntity } from '../entities/player';
import { createCameraSystem } from './camera';

class CameraStub {
  position = { set: vi.fn() };
  lookAt = vi.fn();
}

test('camera system orbits around maze center', () => {
  const ecs = createEcsWorld();
  const player = createPlayerEntity(ecs, { x: 0, z: 0, speed: 2 });

  const camera = new CameraStub();
  const step = createCameraSystem(camera, ecs, player, { centerX: 5, centerZ: 5, distance: 10, height: 15 });
  step();

  // Camera orbits around maze center at (5, 5), starting angle 0 = south of center
  expect(camera.position.set).toHaveBeenCalledWith(5, 15, 15); // centerX, height, centerZ + distance
  expect(camera.lookAt).toHaveBeenCalledWith(5, 0, 5);
});
