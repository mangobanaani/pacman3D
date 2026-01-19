import { applyPellet } from './score';

test('pellet adds 10 points', () => {
  expect(applyPellet(0)).toBe(10);
});

test('energizer adds 50 points', () => {
  expect(applyPellet(0, true)).toBe(50);
});
