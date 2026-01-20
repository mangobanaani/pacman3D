export function wasdToDir(key: string) {
  switch (key) {
    case 'w':
    case 'W':
      return { x: 0, z: -1 };
    case 's':
    case 'S':
      return { x: 0, z: 1 };
    case 'a':
    case 'A':
      return { x: -1, z: 0 };
    case 'd':
    case 'D':
      return { x: 1, z: 0 };
    default:
      return null;
  }
}

export function arrowToRotation(key: string) {
  switch (key) {
    case 'ArrowLeft':
      return -1; // rotate view left (camera moves right)
    case 'ArrowRight':
      return 1;  // rotate view right (camera moves left)
    default:
      return 0;
  }
}

export function arrowToHeight(key: string) {
  switch (key) {
    case 'ArrowUp':
      return -1; // zoom in (lower altitude)
    case 'ArrowDown':
      return 1;  // zoom out (higher altitude)
    default:
      return 0;
  }
}
