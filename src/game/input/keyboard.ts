export function keyToDir(key: string) {
  switch (key) {
    case 'ArrowUp':
    case 'w':
    case 'W':
      return { x: 0, z: -1 };
    case 'ArrowDown':
    case 's':
    case 'S':
      return { x: 0, z: 1 };
    case 'ArrowLeft':
    case 'a':
    case 'A':
      return { x: -1, z: 0 };
    case 'ArrowRight':
    case 'd':
    case 'D':
      return { x: 1, z: 0 };
    default:
      return { x: 0, z: 0 };
  }
}
