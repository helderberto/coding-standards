import { act, renderHook } from '@testing-library/react';

import { useToggle } from './use-toggle';

describe('useToggle', () => {
  it('flips the value each time it toggles', () => {
    const { result } = renderHook(() => useToggle());

    act(() => {
      result.current[1]();
    });

    expect(result.current[0]).toBe(true);
  });
});
