import { useEffect, useMemo, useState } from 'react'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from '../../features/auth/context/AuthProvider.jsx'
import { WhatsappProvider } from '../../features/auth/context/WhatsappContext.jsx'
import { ThemeContext } from './theme'

export function AppProviders({ children }) {
  const [themeMode, setThemeMode] = useState(() => {
    if (typeof window === 'undefined') {
      return 'system'
    }

    return window.localStorage.getItem('conversa-theme') || 'system'
  })

  const [isSystemDark, setIsSystemDark] = useState(() => {
    if (typeof window === 'undefined') {
      return false
    }

    return window.matchMedia('(prefers-color-scheme: dark)').matches
  })

  useEffect(() => {
    if (typeof window === 'undefined') {
      return undefined
    }

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    const handleChange = (event) => {
      setIsSystemDark(event.matches)
    }

    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', handleChange)
      return () => mediaQuery.removeEventListener('change', handleChange)
    }

    mediaQuery.addListener(handleChange)
    return () => mediaQuery.removeListener(handleChange)
  }, [])

  const effectiveTheme = useMemo(() => {
    if (themeMode === 'system') {
      return isSystemDark ? 'dark' : 'light'
    }

    return themeMode
  }, [isSystemDark, themeMode])

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('conversa-theme', themeMode)
    }

    document.documentElement.classList.toggle('theme-dark', effectiveTheme === 'dark')
    document.documentElement.setAttribute('data-theme', effectiveTheme)
  }, [effectiveTheme, themeMode])

  return (
    <ThemeContext.Provider value={{ themeMode, setThemeMode, effectiveTheme }}>
      <AuthProvider>
        <WhatsappProvider>{children}</WhatsappProvider>
      </AuthProvider>
      <Toaster
        position="bottom-right"
        toastOptions={{
          duration: 3500,
          style: {
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-md)',
            color: 'var(--color-text)',
            fontFamily: 'var(--font-sans)',
            background: 'var(--color-surface)',
          },
        }}
      />
    </ThemeContext.Provider>
  )
}

