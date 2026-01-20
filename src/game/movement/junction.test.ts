import { snapTurn } from './junction';

const layout = [
  '#####',
  '#...#',
  '#...#',
  '#...#',
  '#####'
];

test('snapTurn snaps and turns at a junction when desired is open', () => {
  const result = snapTurn(
    layout,
    { x: 2.6, z: 2.55 },
    { x: 1, z: 0 },
    { x: 0, z: -1 },
    0.2
  );
  expect(result.dir).toEqual({ x: 0, z: -1 });
  expect(result.pos).toEqual({ x: 2.5, z: 2.5 });
});

test('snapTurn keeps direction when desired is blocked', () => {
  const result = snapTurn(
    layout,
    { x: 1.55, z: 1.55 },
    { x: 1, z: 0 },
    { x: 0, z: -1 },
    0.2
  );
  expect(result.dir).toEqual({ x: 1, z: 0 });
});

test('snapTurn does not turn when not near junction', () => {
  const result = snapTurn(
    layout,
    { x: 2.1, z: 2.1 },
    { x: 1, z: 0 },
    { x: 0, z: -1 },
    0.2
  );
  expect(result.dir).toEqual({ x: 1, z: 0 });
  expect(result.pos).toEqual({ x: 2.1, z: 2.1 });
});

test('snapTurn stops when past center heading toward wall', () => {
  // Moving east (+x) toward wall at column 4, currently past center of column 3
  const result = snapTurn(
    layout,
    { x: 3.6, z: 1.5 },  // past center (3.5) heading toward wall at x=4
    { x: 1, z: 0 },      // moving east
    { x: 1, z: 0 },      // still wants east
    0.2
  );
  // Should snap back to center and stop
  expect(result.dir).toEqual({ x: 0, z: 0 });
  expect(result.pos).toEqual({ x: 3.5, z: 1.5 });
});
