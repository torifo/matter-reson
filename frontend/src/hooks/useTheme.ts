// useTheme Hook — Task 13.1
// Req: 1.2, 1.3 — Theme persistence and instant switching

import { useState, useCallback, useEffect } from 'react'
import type { ThemeName } from '../config/tamagui.config'

const THEME_STORAGE_KEY = 'matter_reson_theme'
const DEFAULT_THEME: ThemeName = 'light'

interface UseThemeReturn {
  theme: ThemeName
  setTheme: (theme: ThemeName) => void
}

/**
 * Custom hook for theme selection and persistence
 * テーマ選択と永続化のカスタムフック
 *
 * Req: 1.2 — theme changes apply instantly without page reload
 * Req: 1.3 — theme persists across sessions via LocalStorage
 */
export const useTheme = (): UseThemeReturn => {
  const [theme, setThemeState] = useState<ThemeName>(() => {
    // Load from LocalStorage on init
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY)
      if (saved && isValidTheme(saved)) {
        return saved as ThemeName
      }
    } catch {
      // LocalStorage unavailable
    }
    return DEFAULT_THEME
  })

  const setTheme = useCallback((newTheme: ThemeName) => {
    setThemeState(newTheme)
    try {
      localStorage.setItem(THEME_STORAGE_KEY, newTheme)
    } catch {
      // Non-fatal: theme won't persist but switching still works
    }
  }, [])

  return { theme, setTheme }
}

function isValidTheme(value: string): value is ThemeName {
  return ['light', 'dark', 'universalSenior', 'universalChildren'].includes(value)
}
