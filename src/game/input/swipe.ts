export function swipeToDir(dx: number, dy: number) {
  if (Math.abs(dx) > Math.abs(dy)) {
    return { x: dx > 0 ? 1 : -1, z: 0 };
  }
  return { x: 0, z: dy > 0 ? 1 : -1 };
}
