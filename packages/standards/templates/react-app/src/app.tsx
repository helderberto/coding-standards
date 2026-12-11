import { useState } from 'react';

export const COUNT_LABEL = 'Count';

export function App() {
  const [count, setCount] = useState(0);

  return (
    <main>
      <button
        type="button"
        onClick={() => {
          setCount((value) => value + 1);
        }}
      >
        {COUNT_LABEL}: {count}
      </button>
    </main>
  );
}
