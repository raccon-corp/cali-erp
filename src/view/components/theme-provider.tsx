import * as React from "react"
import {
  ThemeContext,
  applyTheme,
  getSystemTheme,
  type ResolvedTheme,
  type Theme,
  type ThemeContextValue,
} from "@/view/hooks/use-theme"

type ThemeProviderProps = {
  children: React.ReactNode
  defaultTheme?: Theme
  storageKey?: string
}

function isTheme(value: string | null): value is Theme {
  return value === "light" || value === "dark" || value === "system"
}

function getStoredTheme(storageKey: string, fallback: Theme): Theme {
  if (typeof window === "undefined") {
    return fallback
  }

  const storedTheme = window.localStorage.getItem(storageKey)

  return isTheme(storedTheme) ? storedTheme : fallback
}

export function ThemeProvider({
  children,
  defaultTheme = "system",
  storageKey = "cali-erp-theme",
}: ThemeProviderProps) {
  const [theme, setThemeState] = React.useState<Theme>(() =>
    getStoredTheme(storageKey, defaultTheme)
  )
  const [resolvedTheme, setResolvedTheme] = React.useState<ResolvedTheme>(
    () => (theme === "system" ? getSystemTheme() : theme)
  )

  React.useEffect(() => {
    window.localStorage.setItem(storageKey, theme)
    setResolvedTheme(applyTheme(theme))
  }, [storageKey, theme])

  React.useEffect(() => {
    if (theme !== "system") {
      return
    }

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)")
    const onChange = () => setResolvedTheme(applyTheme(theme))

    mediaQuery.addEventListener("change", onChange)

    return () => mediaQuery.removeEventListener("change", onChange)
  }, [theme])

  const setTheme = React.useCallback((nextTheme: Theme) => {
    setThemeState(nextTheme)
  }, [])

  const value = React.useMemo<ThemeContextValue>(
    () => ({ theme, resolvedTheme, setTheme }),
    [theme, resolvedTheme, setTheme]
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}
