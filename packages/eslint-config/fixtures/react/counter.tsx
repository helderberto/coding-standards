import { useState } from 'react';

import { sibling } from './sibling';

export function Counter() {
  const [count, setCount] = useState(sibling);
  return (
    <button type="button" onClick={() => setCount(count + 1)}>
      {count}
    </button>
  );
}
