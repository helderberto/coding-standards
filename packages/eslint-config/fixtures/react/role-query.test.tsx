import { render, screen } from '@testing-library/react';

import { Counter } from './counter';

it('renders the count', () => {
  render(<Counter />);

  expect(screen.getByRole('button')).toBeDefined();
});
