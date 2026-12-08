try {
  var stored = localStorage.getItem('ftu-preferences')
  var theme = stored ? JSON.parse(stored).theme : 'system'
  var dark = theme === 'dark' || (theme !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches)
  if (dark) document.documentElement.classList.add('dark')
  if (stored && JSON.parse(stored).textScale) {
    document.documentElement.style.setProperty('--user-scale', String(JSON.parse(stored).textScale))
  }
} catch {
  /* Preferences are optional before the application starts. */
}
