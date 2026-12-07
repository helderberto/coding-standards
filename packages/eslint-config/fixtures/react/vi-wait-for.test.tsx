import { render, screen } from '@testing-library/react';

import { Counter } from './counter';

it('renders the count', async () => {
  render(<Counter />);

  await vi.waitFor(() => expect(screen.getByRole('button')).toBeDefined());
});
