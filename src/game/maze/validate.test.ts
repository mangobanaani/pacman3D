import { MAZE_LAYOUT } from './layout';
import { validateMaze } from './validate';

test('maze is valid and all pellets reachable', () => {
  const result = validateMaze(MAZE_LAYOUT);
  expect(result.ok).toBe(true);
});
