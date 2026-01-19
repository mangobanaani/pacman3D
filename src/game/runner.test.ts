import { createGameRunner } from './runner';

test('runner exposes start and stop', () => {
  const runner = createGameRunner();
  expect(typeof runner.start).toBe('function');
  expect(typeof runner.stop).toBe('function');
});
