import type { World } from 'bitecs';
import { lerpAngle } from '../camera/follow';

type CameraLike = {
  position: { set: (x: number, y: number, z: number) => void };
  lookAt: (x: number, y: number, z: number) => void;
};

export function createCameraSystem(
  camera: CameraLike,
  _ecs: World,
  _target: number,
  options?: { centerX?: number; centerZ?: number; distance?: number; height?: number; smoothing?: number }
) {
  const centerX = options?.centerX ?? 9.5;
  const centerZ = options?.centerZ ?? 9;
  const distance = options?.distance ?? 15;

  let currentAngle = 0;
  let targetAngle = 0;
  let currentHeight = options?.height ?? 18;
  let targetHeight = currentHeight;

  const rotationStep = Math.PI / 8;
  const heightStep = 2;
  const minHeight = 8;
  const maxHeight = 30;

  const update = () => {
    currentAngle = lerpAngle(currentAngle, targetAngle, options?.smoothing ?? 0.06);
    currentHeight += (targetHeight - currentHeight) * 0.06;

    // Camera orbits around maze center
    const camX = centerX + Math.sin(currentAngle) * distance;
    const camZ = centerZ + Math.cos(currentAngle) * distance;

    camera.position.set(camX, currentHeight, camZ);
    camera.lookAt(centerX, 0, centerZ);
  };

  update.rotate = (delta: number) => {
    targetAngle += delta * rotationStep;
  };

  update.changeHeight = (delta: number) => {
    targetHeight = Math.max(minHeight, Math.min(maxHeight, targetHeight + delta * heightStep));
  };

  update.getHeading = () => currentAngle;

  return update;
}
