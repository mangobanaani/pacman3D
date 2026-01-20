import { attachKeyboardControls } from './controls';

function dispatchKey(key: string) {
  window.dispatchEvent(new KeyboardEvent('keydown', { key }));
}

test('WASD controls movement direction', () => {
  const dirs: { x: number; z: number }[] = [];
  const detach = attachKeyboardControls((dir) => dirs.push(dir));
  dispatchKey('w');
  detach();

  expect(dirs[0]).toEqual({ x: 0, z: -1 });
});

test('arrow keys rotate camera', () => {
  const rotations: number[] = [];
  const detach = attachKeyboardControls(() => {}, (delta) => rotations.push(delta));
  dispatchKey('ArrowLeft');
  dispatchKey('ArrowRight');
  detach();

  expect(rotations).toEqual([-1, 1]);
});

test('detach stops further calls', () => {
  const calls: { x: number; z: number }[] = [];
  const detach = attachKeyboardControls((dir) => calls.push(dir));
  detach();
  dispatchKey('d');

  expect(calls.length).toBe(0);
});
