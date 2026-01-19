import { attachKeyboardControls } from './controls';

function dispatchKey(key: string) {
  window.dispatchEvent(new KeyboardEvent('keydown', { key }));
}

test('attachKeyboardControls calls handler with mapped dir', () => {
  const calls: { x: number; z: number }[] = [];
  const detach = attachKeyboardControls((dir) => calls.push(dir));
  dispatchKey('ArrowUp');
  detach();

  expect(calls[0]).toEqual({ x: 0, z: -1 });
});

test('detach stops further calls', () => {
  const calls: { x: number; z: number }[] = [];
  const detach = attachKeyboardControls((dir) => calls.push(dir));
  detach();
  dispatchKey('ArrowRight');

  expect(calls.length).toBe(0);
});
