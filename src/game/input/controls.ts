import { wasdToDir, arrowToRotation, arrowToHeight } from './keyboard';

function rotateDir(dir: { x: number; z: number }, angle: number): { x: number; z: number } {
  const cos = Math.cos(-angle);
  const sin = Math.sin(-angle);
  const x = dir.x * cos - dir.z * sin;
  const z = dir.x * sin + dir.z * cos;
  // Snap to cardinal directions
  const ax = Math.abs(x);
  const az = Math.abs(z);
  if (ax > az) {
    return { x: x > 0 ? 1 : -1, z: 0 };
  } else if (az > ax) {
    return { x: 0, z: z > 0 ? 1 : -1 };
  }
  return { x: 0, z: 0 };
}

export function attachKeyboardControls(
  onDir: (dir: { x: number; z: number }) => void,
  onRotate?: (delta: number) => void,
  onHeight?: (delta: number) => void,
  getHeading?: () => number
) {
  // Track which movement keys are currently pressed
  const pressedKeys = new Set<string>();

  const updateDirection = () => {
    // Find the most recent pressed movement key
    let dir: { x: number; z: number } | null = null;
    for (const key of pressedKeys) {
      dir = wasdToDir(key);
      if (dir) break;
    }
    if (dir) {
      const heading = getHeading?.() ?? 0;
      const rotated = rotateDir(dir, heading);
      onDir(rotated);
    } else {
      onDir({ x: 0, z: 0 }); // Stop when no movement keys pressed
    }
  };

  const keydownHandler = (event: KeyboardEvent) => {
    const dir = wasdToDir(event.key);
    if (dir) {
      pressedKeys.add(event.key.toLowerCase());
      updateDirection();
      return;
    }
    const rot = arrowToRotation(event.key);
    if (rot !== 0 && onRotate) {
      onRotate(rot);
      return;
    }
    const height = arrowToHeight(event.key);
    if (height !== 0 && onHeight) {
      onHeight(height);
    }
  };

  const keyupHandler = (event: KeyboardEvent) => {
    pressedKeys.delete(event.key.toLowerCase());
    updateDirection();
  };

  window.addEventListener('keydown', keydownHandler);
  window.addEventListener('keyup', keyupHandler);
  return () => {
    window.removeEventListener('keydown', keydownHandler);
    window.removeEventListener('keyup', keyupHandler);
  };
}
