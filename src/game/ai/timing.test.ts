import { nextMode } from './timing';

test('scatter transitions to chase after timer', () => {
  expect(nextMode('scatter', 8.0)).toBe('chase');
});
