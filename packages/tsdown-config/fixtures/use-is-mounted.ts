'use client';

import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';

export function useIsMounted(): RefObject<boolean> {
  const isMounted = useRef(false);

  useEffect(() => {
    isMounted.current = true;

    return () => {
      isMounted.current = false;
    };
  }, []);

  return isMounted;
}
