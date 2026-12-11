import { useState } from 'react';

interface ToggleProps {
  enabled: boolean;
}

export function Toggle({ enabled }: ToggleProps) {
  if (enabled) {
    const [on] = useState(true);
    return <p>{String(on)}</p>;
  }
  return null;
}
