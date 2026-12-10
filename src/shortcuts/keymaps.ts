// Tastenkürzel-Profile. Das Beispiel aus der ElevenLabs-Anzeige:
// "letting editors coming from Premiere Pro or Final Cut Pro rebind their keyboard shortcuts in one step".
//
// Abgleich am 08.12.2026 mit den offiziellen Listen (siehe `source` je Profil):
// - Wiedergabe (Leertaste, J/K/L, Pfeiltasten) ist in beiden Programmen genau so belegt → `native`.
// - Presets, Intensität, Vorher/Nachher und Zurücksetzen gibt es dort nicht. Diese Aktionen behalten in
//   jedem Profil die Standard-Kürzel und werden im UI als "Default" markiert, nie als Premiere/Final Cut.
// Bewusst NICHT übernommen: Final Cuts "Comparison Viewer" (Control-Command-6) ist ein eigener Viewer,
// kein Vorher/Nachher-Split. Cmd+Backspace wäre in Final Cut "Move to Trash" – daher nicht für Reset.

export type ActionId =
  | 'playPause'
  | 'shuttleBack'
  | 'shuttleStop'
  | 'shuttleForward'
  | 'stepBack'
  | 'stepForward'
  | 'toggleCompare'
  | 'prevPreset'
  | 'nextPreset'
  | 'intensityDown'
  | 'intensityUp'
  | 'resetGrade'

export const ACTIONS: { id: ActionId; label: string }[] = [
  { id: 'playPause', label: 'Play / pause' },
  { id: 'shuttleBack', label: 'Shuttle back' },
  { id: 'shuttleStop', label: 'Shuttle stop' },
  { id: 'shuttleForward', label: 'Shuttle forward (press again = faster)' },
  { id: 'stepBack', label: 'Previous frame' },
  { id: 'stepForward', label: 'Next frame' },
  { id: 'toggleCompare', label: 'Before / after' },
  { id: 'prevPreset', label: 'Previous preset' },
  { id: 'nextPreset', label: 'Next preset' },
  { id: 'intensityDown', label: 'Preset intensity −' },
  { id: 'intensityUp', label: 'Preset intensity +' },
  { id: 'resetGrade', label: 'Reset grade' },
]

export type Keymap = Record<ActionId, string[]>

export interface KeymapProfile {
  id: string
  name: string
  /** Kurzname für die Markierung in der Tabelle, z. B. "Premiere Pro" */
  short: string
  keymap: Keymap
  /** Aktionen, deren Kürzel im Original-Programm genau so belegt sind (geprüft) */
  native: ActionId[]
  source?: { label: string; url: string }
}

// Aktionen, die es nur in unserem Editor gibt – gleiche Kürzel in allen Profilen
const ownActions: Pick<Keymap, 'toggleCompare' | 'prevPreset' | 'nextPreset' | 'intensityDown' | 'intensityUp' | 'resetGrade'> = {
  toggleCompare: ['C'],
  prevPreset: ['['],
  nextPreset: [']'],
  intensityDown: ['-'],
  intensityUp: ['='],
  resetGrade: ['R'],
}

// In Premiere Pro und Final Cut Pro identisch belegt (beide Quellen geprüft)
const playbackJKL: Pick<Keymap, 'playPause' | 'shuttleBack' | 'shuttleStop' | 'shuttleForward' | 'stepBack' | 'stepForward'> = {
  playPause: ['Space'],
  shuttleBack: ['J'],
  shuttleStop: ['K'],
  shuttleForward: ['L'],
  stepBack: ['ArrowLeft'],
  stepForward: ['ArrowRight'],
}
const PLAYBACK_ACTIONS = Object.keys(playbackJKL) as ActionId[]

export const PROFILES: KeymapProfile[] = [
  {
    id: 'standard',
    name: 'Default',
    short: 'Default',
    keymap: {
      playPause: ['Space'],
      shuttleBack: [],
      shuttleStop: [],
      shuttleForward: [],
      stepBack: ['ArrowLeft'],
      stepForward: ['ArrowRight'],
      ...ownActions,
    },
    native: [],
  },
  {
    id: 'premiere',
    name: 'Premiere Pro-style',
    short: 'Premiere Pro',
    keymap: { ...playbackJKL, ...ownActions },
    native: PLAYBACK_ACTIONS,
    source: {
      label: 'Adobe Help',
      // Leertaste + Pfeiltasten: Default-Liste; J/K/L: Seite zur Wiedergabe im Program Monitor
      url: 'https://helpx.adobe.com/premiere/desktop/render-and-export/render-sequences-for-playback/play-active-sequence-in-program-monitor.html',
    },
  },
  {
    id: 'finalcut',
    name: 'Final Cut Pro-style',
    short: 'Final Cut Pro',
    keymap: { ...playbackJKL, ...ownActions },
    native: PLAYBACK_ACTIONS,
    source: {
      label: 'Apple Support',
      url: 'https://support.apple.com/guide/final-cut-pro/keyboard-shortcuts-ver90ba5929/mac',
    },
  },
]

export const PROFILE_BY_ID = Object.fromEntries(PROFILES.map((p) => [p.id, p])) as Record<string, KeymapProfile>

// Tastendruck → einheitlicher String, z. B. "Mod+Shift+K". "Mod" = Cmd auf dem Mac, Ctrl sonst.
export function comboFromEvent(e: KeyboardEvent): string | null {
  if (['Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) return null
  const parts: string[] = []
  if (e.metaKey || e.ctrlKey) parts.push('Mod')
  if (e.altKey) parts.push('Alt')
  const key = e.key === ' ' ? 'Space' : e.key.length === 1 ? e.key.toUpperCase() : e.key
  // Shift nur bei Nicht-Zeichen-Tasten notieren (bei Zeichen steckt Shift schon im Zeichen)
  if (e.shiftKey && e.key.length > 1) parts.push('Shift')
  parts.push(key)
  return parts.join('+')
}

export function prettyCombo(combo: string): string {
  const isMac = typeof navigator !== 'undefined' && /Mac/.test(navigator.platform)
  return combo
    .replace('Mod', isMac ? '⌘' : 'Ctrl')
    .replace('ArrowLeft', '←')
    .replace('ArrowRight', '→')
    .replace('Backspace', '⌫')
}
