import { getWalkableDirs, isJunction, isWalkable, toGrid, toWorld } from './grid';

const layout = [
  '#####',
  '#...#',
  '#...#',
  '#...#',
  '#####'
];

test('isWalkable returns false for walls', () => {
  expect(isWalkable(layout, 0, 0)).toBe(false);
  expect(isWalkable(layout, 1, 1)).toBe(true);
});

test('toGrid floors to get tile index', () => {
  expect(toGrid({ x: 1.5, z: 2.5 })).toEqual({ x: 1, z: 2 });
  expect(toGrid({ x: 1.9, z: 2.9 })).toEqual({ x: 1, z: 2 });
});

test('toWorld returns world coordinates for grid', () => {
  expect(toWorld({ x: 2, z: 3 })).toEqual({ x: 2, z: 3 });
});

test('getWalkableDirs returns cardinal walkable directions', () => {
  const dirs = getWalkableDirs(layout, { x: 2, z: 2 });
  expect(dirs).toEqual(
    expect.arrayContaining([
      { x: 1, z: 0 },
      { x: -1, z: 0 },
      { x: 0, z: 1 },
      { x: 0, z: -1 }
    ])
  );
});

test('isJunction true when 3+ exits', () => {
  expect(isJunction(layout, { x: 2, z: 2 })).toBe(true);
  expect(isJunction(layout, { x: 1, z: 1 })).toBe(false);
});
