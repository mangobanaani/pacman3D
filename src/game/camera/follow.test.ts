import { computeFollowCamera, lerpAngle } from './follow';

test('camera offset rotates with movement direction', () => {
  const result = computeFollowCamera(
    { x: 0, y: 0, z: 0 },
    { x: 0, z: 1 },
    { distance: 5, height: 10, smoothing: 1 }
  );

  expect(result.position).toEqual({ x: 0, y: 10, z: -5 });
});

test('camera offset rotates when heading east', () => {
  const result = computeFollowCamera(
    { x: 0, y: 0, z: 0 },
    { x: 1, z: 0 },
    { distance: 5, height: 10, smoothing: 1 }
  );

  expect(result.position.x).toBeCloseTo(-5);
  expect(result.position.y).toBe(10);
  expect(result.position.z).toBeCloseTo(0);
});

test('lerpAngle interpolates between angles', () => {
  expect(lerpAngle(0, Math.PI / 2, 0.5)).toBeCloseTo(Math.PI / 4);
});

test('lerpAngle handles wrapping around PI', () => {
  const result = lerpAngle(Math.PI * 0.9, -Math.PI * 0.9, 0.5);
  expect(result).toBeCloseTo(Math.PI);
});
