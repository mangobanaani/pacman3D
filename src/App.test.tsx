import { render, screen } from '@testing-library/react';
import App from './App';

test('renders game root container', () => {
  render(<App />);
  const root = screen.getByTestId('game-root');
  expect(root).toBeInTheDocument();
});
