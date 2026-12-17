import { createContext, useContext } from 'react'

export const ThemeContext = createContext({
  themeMode: 'system',
  effectiveTheme: 'light',
  setThemeMode: () => {},
})

export function useTheme() {
  return useContext(ThemeContext)
}
