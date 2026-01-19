import { computeFollowCamera } from './follow';

test('camera offset rotates with movement direction', () => {
  const result = computeFollowCamera(
    { x: 0, y: 0, z: 0 },
    { x: 0, z: 1 },
    { distance: 5, height: 10 }
  );

  expect(result.position).toEqual({ x: 0, y: 10, z: -5 });
});

test('camera offset rotates when heading east', () => {
  const result = computeFollowCamera(
    { x: 0, y: 0, z: 0 },
    { x: 1, z: 0 },
    { distance: 5, height: 10 }
  );

  expect(result.position).toEqual({ x: -5, y: 10, z: 0 });
});
