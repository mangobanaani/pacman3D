import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import App from './App';

vi.mock('./game/renderer', () => ({
  initRenderer: () => ({ renderer: {}, scene: {}, camera: {} }),
}));

vi.mock('./game/runner', () => ({
  createGameRunner: () => ({ start: vi.fn(), stop: vi.fn() }),
}));

vi.mock('./game/setup', () => ({
  initGameSystems: () => Promise.resolve({ world: { colliders: { len: () => 1 } } }),
}));

test('renders game root container', () => {
  render(<App />);
  const root = screen.getByTestId('game-root');
  expect(root).toBeInTheDocument();
});
