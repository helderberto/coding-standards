import { useState } from 'react';

export function Toggle({ enabled }: { enabled: boolean }) {
  if (enabled) {
    const [on] = useState(true);
    return <p>{String(on)}</p>;
  }
  return null;
}
