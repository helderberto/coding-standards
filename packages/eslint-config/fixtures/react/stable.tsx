import { createContext, type ReactNode, useMemo } from 'react';

const NO_TAGS: string[] = [];
const ThemeContext = createContext({ dark: false });

interface TagsProps {
  tags?: string[];
}

export function Tags({ tags = NO_TAGS }: TagsProps) {
  return <p>{tags.join(', ')}</p>;
}

interface ThemeProviderProps {
  dark: boolean;
  children: ReactNode;
}

export function ThemeProvider({ dark, children }: ThemeProviderProps) {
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
