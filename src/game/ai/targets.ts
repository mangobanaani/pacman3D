export type GridPos = { x: number; z: number };
export type Dir = { x: number; z: number };

function add(a: GridPos, b: GridPos) {
  return { x: a.x + b.x, z: a.z + b.z };
}

function scale(a: GridPos, k: number) {
  return { x: a.x * k, z: a.z * k };
}

function distanceSq(a: GridPos, b: GridPos) {
  const dx = a.x - b.x;
  const dz = a.z - b.z;
  return dx * dx + dz * dz;
}

export function targetBlinky(pac: GridPos) {
  return { x: pac.x, z: pac.z };
}

export function targetPinky(pac: GridPos, dir: Dir) {
  if (dir.x === 0 && dir.z === -1) {
    return { x: pac.x - 4, z: pac.z - 4 };
  }
  return add(pac, scale(dir, 4));
}

export function targetInky(pac: GridPos, dir: Dir, blinky: GridPos) {
  let ahead = add(pac, scale(dir, 2));
  if (dir.x === 0 && dir.z === -1) {
    ahead = { x: pac.x - 2, z: pac.z - 2 };
  }
  const vector = { x: ahead.x - blinky.x, z: ahead.z - blinky.z };
  return { x: blinky.x + vector.x * 2, z: blinky.z + vector.z * 2 };
}

export function targetClyde(pac: GridPos, clyde: GridPos, scatter: GridPos) {
  return distanceSq(pac, clyde) > 64 ? pac : scatter;
}
