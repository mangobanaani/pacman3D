import { keyToDir } from './keyboard';

export function attachKeyboardControls(
  onDir: (dir: { x: number; z: number }) => void
) {
  const handler = (event: KeyboardEvent) => {
    onDir(keyToDir(event.key));
  };
  window.addEventListener('keydown', handler);
  return () => window.removeEventListener('keydown', handler);
}
