'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import { flushSync } from 'react-dom'

export type Theme = 'light' | 'dark'

type Origin = { x: number; y: number }

interface ThemeContextValue {
  theme: Theme
  setTheme: (theme: Theme, origin?: Origin) => void
  toggleTheme: (origin?: Origin) => void
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: 'light',
  setTheme: () => {},
  toggleTheme: () => {},
})

const STORAGE_KEY = 'bhoomi-theme'

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>('light')

  useEffect(() => {
    const root = document.documentElement
    setThemeState(root.classList.contains('dark') ? 'dark' : 'light')

    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const onSystemChange = (event: MediaQueryListEvent) => {
      let stored: string | null = null
      try {
        stored = localStorage.getItem(STORAGE_KEY)
      } catch {
        stored = null
      }
      if (stored) return
      const next: Theme = event.matches ? 'dark' : 'light'
      root.classList.toggle('dark', next === 'dark')
      root.style.colorScheme = next
      setThemeState(next)
    }

    media.addEventListener('change', onSystemChange)
    return () => media.removeEventListener('change', onSystemChange)
  }, [])

  const setTheme = useCallback((next: Theme, origin?: Origin) => {
    const root = document.documentElement

    const commit = () => {
      root.classList.toggle('dark', next === 'dark')
      root.style.colorScheme = next
      setThemeState(next)
      try {
        localStorage.setItem(STORAGE_KEY, next)
      } catch {
        /* storage can be unavailable in private mode */
      }
    }

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const startViewTransition = (
      document as Document & { startViewTransition?: (cb: () => void) => void }
    ).startViewTransition

    if (!startViewTransition || prefersReduced) {
      commit()
      return
    }

    root.style.setProperty('--vt-x', `${origin?.x ?? window.innerWidth - 64}px`)
    root.style.setProperty('--vt-y', `${origin?.y ?? 48}px`)
    startViewTransition.call(document, () => flushSync(commit))
  }, [])

  const toggleTheme = useCallback(
    (origin?: Origin) => {
      setTheme(theme === 'dark' ? 'light' : 'dark', origin)
    },
    [setTheme, theme],
  )

  const value = useMemo(
    () => ({ theme, setTheme, toggleTheme }),
    [theme, setTheme, toggleTheme],
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  return useContext(ThemeContext)
}
