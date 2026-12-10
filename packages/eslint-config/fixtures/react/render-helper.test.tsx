import { render, screen } from '@testing-library/react';

import { Counter } from './counter';

const renderCounter = () => render(<Counter />);

it('renders the count', () => {
  renderCounter();

  expect(screen.getByRole('button')).toBeDefined();
});
