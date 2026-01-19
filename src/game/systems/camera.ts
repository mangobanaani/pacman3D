import type { World } from 'bitecs';
import { computeFollowCamera } from '../camera/follow';
import { Direction, Position } from '../components';

type CameraLike = {
  position: { set: (x: number, y: number, z: number) => void };
  lookAt: (x: number, y: number, z: number) => void;
};

export function createCameraSystem(
  camera: CameraLike,
  _ecs: World,
  target: number,
  options?: { distance?: number; height?: number }
) {
  return () => {
    const targetPos = {
      x: Position.x[target],
      y: 0,
      z: Position.z[target],
    };
    const dir = { x: Direction.x[target], z: Direction.z[target] };
    const result = computeFollowCamera(targetPos, dir, options);
    camera.position.set(result.position.x, result.position.y, result.position.z);
    camera.lookAt(result.lookAt.x, result.lookAt.y, result.lookAt.z);
  };
}
