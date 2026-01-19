import { targetBlinky, targetClyde, targetInky, targetPinky } from './targets';

const pac = { x: 10, z: 10 };

// Classic Pinky bug: when facing up, offset left too.
const up = { x: 0, z: -1 };
const right = { x: 1, z: 0 };

test('blinky targets pacman tile', () => {
  expect(targetBlinky(pac)).toEqual({ x: 10, z: 10 });
});

test('pinky targets 4 tiles ahead (right)', () => {
  expect(targetPinky(pac, right)).toEqual({ x: 14, z: 10 });
});

test('pinky uses classic up bug (left offset)', () => {
  expect(targetPinky(pac, up)).toEqual({ x: 6, z: 6 });
});

test('inky doubles vector from blinky to two-ahead tile', () => {
  const blinky = { x: 8, z: 10 };
  expect(targetInky(pac, right, blinky)).toEqual({ x: 16, z: 10 });
});

test('clyde targets pacman when far, scatter when near', () => {
  const scatter = { x: 0, z: 20 };
  expect(targetClyde(pac, { x: 0, z: 0 }, scatter)).toEqual(pac);
  expect(targetClyde(pac, { x: 12, z: 12 }, scatter)).toEqual(scatter);
});
