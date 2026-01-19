import { keyToDir } from './keyboard';
import { swipeToDir } from './swipe';

test('keyToDir maps ArrowUp to north', () => {
  expect(keyToDir('ArrowUp')).toEqual({ x: 0, z: -1 });
});

test('swipeToDir maps right swipe to east', () => {
  expect(swipeToDir(50, 5)).toEqual({ x: 1, z: 0 });
});
