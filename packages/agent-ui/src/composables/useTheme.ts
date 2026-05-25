import { ref, watchEffect } from 'vue'

type Theme = 'light' | 'dark' | 'system'

const theme = ref<Theme>(loadTheme())

function loadTheme(): Theme {
  if (typeof localStorage === 'undefined') return 'system'
  return (localStorage.getItem('agent-ui-theme') as Theme) ?? 'system'
}

function saveTheme(t: Theme) {
  localStorage.setItem('agent-ui-theme', t)
}

function applyTheme(t: Theme) {
  const root = document.documentElement
  const isDark = t === 'dark' || (t === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)
  root.classList.toggle('dark', isDark)
}

export function useTheme() {
  watchEffect(() => {
    applyTheme(theme.value)
    saveTheme(theme.value)
  })

  if (theme.value === 'system') {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
      applyTheme(theme.value)
    })
  }

  function setTheme(t: Theme) {
    theme.value = t
  }

  function toggleTheme() {
    const current = theme.value
    if (current === 'dark') setTheme('light')
    else if (current === 'light') setTheme('dark')
    else setTheme(document.documentElement.classList.contains('dark') ? 'light' : 'dark')
  }

  const resolvedTheme = () => {
    if (theme.value === 'system') {
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
    }
    return theme.value
  }

  return {
    theme,
    setTheme,
    toggleTheme,
    resolvedTheme,
  }
}
