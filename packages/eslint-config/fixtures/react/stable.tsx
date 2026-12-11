import { createContext, type ReactNode, useMemo } from 'react';

const NO_TAGS: string[] = [];
const ThemeContext = createContext({ dark: false });

export function Tags({ tags = NO_TAGS }: { tags?: string[] }) {
  return <p>{tags.join(', ')}</p>;
}

export function ThemeProvider({ dark, children }: { dark: boolean; children: ReactNode }) {
  const value = useMemo(() => ({ dark }), [dark]);
  return (
    <ThemeContext value={value}>
      <button type="button">Toggle</button>
      <a href="https://example.com" target="_blank" rel="noreferrer">
        Docs
      </a>
      {children}
    </ThemeContext>
  );
}
