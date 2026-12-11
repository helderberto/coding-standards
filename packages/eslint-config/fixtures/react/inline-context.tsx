import { createContext, type ReactNode } from 'react';

const ThemeContext = createContext({ dark: false });

export function ThemeProvider({ dark, children }: { dark: boolean; children: ReactNode }) {
  return <ThemeContext value={{ dark }}>{children}</ThemeContext>;
}
