import { vi } from 'vitest';
import { createGameRunner } from './runner';

test('runner exposes start and stop', () => {
  const runner = createGameRunner();
  expect(typeof runner.start).toBe('function');
  expect(typeof runner.stop).toBe('function');
});

test('runner calls onFrame callback', () => {
  const runner = createGameRunner();
  const onFrame = vi.fn();
  const renderer = { render: vi.fn() } as unknown as { render: () => void };
  const scene = {} as unknown;
  const camera = {} as unknown;

  vi.stubGlobal('requestAnimationFrame', () => 1);
  vi.stubGlobal('cancelAnimationFrame', () => undefined);

  runner.start(scene as any, camera as any, renderer as any, onFrame);

  expect(onFrame).toHaveBeenCalled();
});
