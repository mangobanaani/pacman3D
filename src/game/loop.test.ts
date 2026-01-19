import { createFixedStepLoop } from './loop';

test('fixed-step loop accumulates and ticks at 60hz', () => {
  const ticks: number[] = [];
  const loop = createFixedStepLoop((dt) => ticks.push(dt));

  loop.step(1 / 30); // 33ms
  expect(ticks.length).toBe(2); // two 16.6ms ticks
});
