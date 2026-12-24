import { useCallback, useState } from 'react'

export type Theme = 'dark' | 'light'

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(() =>
    document.documentElement.classList.contains('light') ? 'light' : 'dark',
  )

  const toggle = useCallback(() => {
    const next: Theme = document.documentElement.classList.contains('light') ? 'dark' : 'light'
    const apply = () => {
      document.documentElement.classList.toggle('light', next === 'light')
      document
        .querySelector('meta[name="theme-color"]')
        ?.setAttribute('content', next === 'light' ? '#ffffff' : '#000000')
    }

    try {
      localStorage.setItem('theme', next)
    } catch {
      // Private browsing can refuse storage. The theme still changes for this visit.
    }

    // Cross-fades the whole page where the browser supports it.
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    if (document.startViewTransition && !calm) document.startViewTransition(apply)
    else apply()

    setTheme(next)
  }, [])

  return { theme, toggle }
}
