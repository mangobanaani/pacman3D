import { buildWallColliders } from './colliders';
import { MAZE_LAYOUT } from '../maze/layout';

test('buildWallColliders returns at least one wall', () => {
  const walls = buildWallColliders(MAZE_LAYOUT);
  expect(walls.length).toBeGreaterThan(0);
});
