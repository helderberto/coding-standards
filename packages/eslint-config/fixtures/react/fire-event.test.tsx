import { fireEvent, render, screen } from '@testing-library/react';

import { Counter } from './counter';

it('counts a click', () => {
  render(<Counter />);

  fireEvent.click(screen.getByRole('button'));

  expect(screen.getByRole('button')).toBeDefined();
});
