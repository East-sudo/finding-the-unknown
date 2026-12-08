import { create } from 'zustand'
import { db, type PreferenceRow } from '../persistence/db.ts'

export const defaultPreferences: Omit<PreferenceRow, 'id'> = {
  theme: 'system',
  readingMode: 'guided',
  textScale: 1,
  reducedMotion: false,
  reducedComplexity: false,
  sidebarCollapsed: false,
  contextPanel: true,
}

const STORAGE_KEY = 'ftu-preferences'

interface PreferenceState extends Omit<PreferenceRow, 'id'> {
  ready: boolean
  hydrate: () => Promise<void>
  update: (patch: Partial<Omit<PreferenceRow, 'id'>>) => Promise<void>
}

export const usePreferences = create<PreferenceState>((set, get) => ({
  ...readLocal(),
  ready: false,
  async hydrate() {
    const local = readLocal()
    applyPreferences(local)
    set({ ...local, ready: true })
    try {
      const stored = await db.preferences.get('preferences')
      if (stored) {
        const { id: _id, ...prefs } = stored
        applyPreferences(prefs)
        writeLocal(prefs)
        set({ ...prefs, ready: true })
      } else {
        await db.preferences.put({ id: 'preferences', ...getPrefs(get()) })
      }
    } catch {
      set({ ready: true })
    }
  },
  async update(patch) {
    const next = { ...getPrefs(get()), ...patch }
    applyPreferences(next)
    writeLocal(next)
    set(next)
    try {
      await db.preferences.put({ id: 'preferences', ...next })
    } catch {
      // The on-screen preference still applies if storage is blocked.
    }
  },
}))

function getPrefs(state: PreferenceState): Omit<PreferenceRow, 'id'> {
  return {
    theme: state.theme,
    readingMode: state.readingMode,
    textScale: state.textScale,
    reducedMotion: state.reducedMotion,
    reducedComplexity: state.reducedComplexity,
    sidebarCollapsed: state.sidebarCollapsed,
    contextPanel: state.contextPanel,
  }
}

export function applyPreferences(prefs: Omit<PreferenceRow, 'id'>): void {
  const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches
  const dark = prefs.theme === 'dark' || (prefs.theme === 'system' && systemDark)
  document.documentElement.classList.toggle('dark', dark)
  document.documentElement.classList.toggle('reduce-motion', prefs.reducedMotion)
  document.documentElement.dataset.complexity = prefs.reducedComplexity ? 'reduced' : 'standard'
  document.documentElement.style.setProperty('--user-scale', String(prefs.textScale))
}

function readLocal(): Omit<PreferenceRow, 'id'> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaultPreferences
    const parsed = JSON.parse(raw) as Partial<Omit<PreferenceRow, 'id'>>
    return { ...defaultPreferences, ...parsed }
  } catch {
    return defaultPreferences
  }
}

function writeLocal(prefs: Omit<PreferenceRow, 'id'>): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs))
}

export function installThemeListener(): () => void {
  const media = window.matchMedia('(prefers-color-scheme: dark)')
  const onChange = () => {
    if (usePreferences.getState().theme === 'system') applyPreferences(getPrefs(usePreferences.getState()))
  }
  media.addEventListener('change', onChange)
  return () => media.removeEventListener('change', onChange)
}
