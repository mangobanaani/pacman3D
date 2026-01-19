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
    { x: 2.1, z: 2.05 },
    { x: 1, z: 0 },
    { x: 0, z: -1 },
    0.2
  );
  expect(result.dir).toEqual({ x: 0, z: -1 });
  expect(result.pos).toEqual({ x: 2, z: 2 });
});

test('snapTurn keeps direction when desired is blocked', () => {
  const result = snapTurn(
    layout,
    { x: 1.05, z: 1.05 },
    { x: 1, z: 0 },
    { x: 0, z: -1 },
    0.2
  );
  expect(result.dir).toEqual({ x: 1, z: 0 });
});

test('snapTurn does not turn when not near junction', () => {
  const result = snapTurn(
    layout,
    { x: 2.6, z: 2.4 },
    { x: 1, z: 0 },
    { x: 0, z: -1 },
    0.2
  );
  expect(result.dir).toEqual({ x: 1, z: 0 });
  expect(result.pos).toEqual({ x: 2.6, z: 2.4 });
});
