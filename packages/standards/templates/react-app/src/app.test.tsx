import { screen } from '@testing-library/react';

import { App, COUNT_LABEL } from '@/app';
import { renderWithProviders } from '@/test/render';

describe('App', () => {
  it('counts each click', async () => {
    const { user } = renderWithProviders(<App />);

    await user.click(screen.getByRole('button', { name: `${COUNT_LABEL}: 0` }));

    expect(screen.getByRole('button', { name: `${COUNT_LABEL}: 1` })).toBeInTheDocument();
  });
});
