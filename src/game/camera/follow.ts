export type Vec3 = { x: number; y: number; z: number };
export type Dir = { x: number; z: number };

export function lerpAngle(current: number, target: number, t: number): number {
  let diff = target - current;
  while (diff > Math.PI) diff -= 2 * Math.PI;
  while (diff < -Math.PI) diff += 2 * Math.PI;
  return current + diff * t;
}

export function computeFollowCamera(
  target: Vec3,
  dir: Dir,
  options: { distance?: number; height?: number; currentHeading?: number; smoothing?: number } = {}
) {
  const distance = options.distance ?? 4;
  const height = options.height ?? 12;
  const smoothing = options.smoothing ?? 1;

  const targetHeading = dir.x === 0 && dir.z === 0 ? 0 : Math.atan2(dir.x, dir.z);
  const currentHeading = options.currentHeading ?? targetHeading;
  const heading = lerpAngle(currentHeading, targetHeading, smoothing);

  const offsetX = -Math.sin(heading) * distance;
  const offsetZ = -Math.cos(heading) * distance;

  return {
    position: {
      x: target.x + offsetX,
      y: height,
      z: target.z + offsetZ
    },
    lookAt: { x: target.x, y: 0, z: target.z },
    heading
  };
}
