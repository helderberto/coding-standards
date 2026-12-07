import { render } from '@testing-library/react';

import { Counter } from './counter';

it('renders the count', () => {
  const { container } = render(<Counter />);

  expect(container.querySelector('button')).toBeDefined();
});
