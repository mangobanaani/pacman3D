export type Vec3 = { x: number; y: number; z: number };
export type Dir = { x: number; z: number };

const EPSILON = 1e-9;

function clampNearZero(value: number) {
  return Math.abs(value) < EPSILON ? 0 : value;
}

export function computeFollowCamera(
  target: Vec3,
  dir: Dir,
  options: { distance?: number; height?: number } = {}
) {
  const distance = options.distance ?? 6;
  const height = options.height ?? 8;
  const heading = dir.x === 0 && dir.z === 0 ? 0 : Math.atan2(dir.x, dir.z);

  const offsetX = clampNearZero(-Math.sin(heading) * distance);
  const offsetZ = clampNearZero(-Math.cos(heading) * distance);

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
