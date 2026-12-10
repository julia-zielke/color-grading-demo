import { ACTIONS, PROFILE_BY_ID, type Keymap } from './keymaps'

// Profil und eigene Kürzel zwischen Besuchen merken.
// localStorage kann fehlen oder werfen (Privatmodus, gesperrte Cookies) → immer in try/catch,
// und gespeicherte Daten werden geprüft, bevor sie benutzt werden.

const KEY = 'presets-demo.shortcuts.v1'

export interface ShortcutSettings {
  profileId: string
  keymap: Keymap
  customized: boolean
}

export const DEFAULT_SHORTCUTS: ShortcutSettings = {
  profileId: 'standard',
  keymap: PROFILE_BY_ID.standard.keymap,
  customized: false,
}

function isKeymap(v: unknown): v is Keymap {
  if (!v || typeof v !== 'object') return false
  const km = v as Record<string, unknown>
  return ACTIONS.every((a) => Array.isArray(km[a.id]) && (km[a.id] as unknown[]).every((c) => typeof c === 'string'))
}

export function loadShortcutSettings(): ShortcutSettings {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return DEFAULT_SHORTCUTS
    const data = JSON.parse(raw) as Partial<ShortcutSettings>
    if (typeof data.profileId !== 'string' || !PROFILE_BY_ID[data.profileId]) return DEFAULT_SHORTCUTS
    // Nicht angepasst → immer die aktuelle Profilbelegung nehmen (falls sich das Profil im Code geändert hat)
    if (!data.customized) return { profileId: data.profileId, keymap: PROFILE_BY_ID[data.profileId].keymap, customized: false }
    if (!isKeymap(data.keymap)) return DEFAULT_SHORTCUTS
    return { profileId: data.profileId, keymap: data.keymap, customized: true }
  } catch {
    return DEFAULT_SHORTCUTS
  }
}

export function saveShortcutSettings(settings: ShortcutSettings) {
  try {
    localStorage.setItem(KEY, JSON.stringify(settings))
  } catch {
    // Speichern ist ein Komfort – ohne geht die Demo trotzdem
  }
}
