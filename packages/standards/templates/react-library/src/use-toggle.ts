import { useCallback, useState } from 'react';

export function useToggle(initial = false): readonly [boolean, () => void] {
  const [on, setOn] = useState(initial);
  const toggle = useCallback(() => {
    setOn((value) => !value);
  }, []);
  return [on, toggle];
}
