import { useEffect, useState } from 'react'
import { ACTIONS, PROFILES, PROFILE_BY_ID, comboFromEvent, prettyCombo, type ActionId, type Keymap } from '../shortcuts/keymaps'

export interface ShortcutConflict {
  combo: string
  action: ActionId
  takenFrom: ActionId[]
  previous: Keymap
  previousCustomized: boolean
}

const LABEL = Object.fromEntries(ACTIONS.map((a) => [a.id, a.label])) as Record<ActionId, string>

interface Props {
  profileId: string
  keymap: Keymap
  customized: boolean
  onProfile: (id: string) => void
  onRebind: (action: ActionId, combo: string) => void
  conflict: ShortcutConflict | null
  onUndoConflict: () => void
  onDismissConflict: () => void
  onCapturingChange: (capturing: boolean) => void
}

// "Coming from Premiere or Final Cut? Switch in one step." – plus einzelne Kürzel neu belegen.
export function ShortcutPanel({
  profileId,
  keymap,
  customized,
  onProfile,
  onRebind,
  conflict,
  onUndoConflict,
  onDismissConflict,
  onCapturingChange,
}: Props) {
  const [capturing, setCapturing] = useState<ActionId | null>(null)
  const profile = PROFILE_BY_ID[profileId]

  // Woher kommt ein Kürzel? Geprüft aus dem Original-Programm, eigene Standardbelegung oder vom Nutzer geändert.
  const origin = (id: ActionId): { label: string; kind: 'native' | 'default' | 'custom' } | null => {
    const same = keymap[id].join('|') === profile.keymap[id].join('|')
    if (!same) return { label: 'custom', kind: 'custom' }
    if (profile.native.includes(id)) return { label: profile.short, kind: 'native' }
    if (profile.id !== 'standard') return { label: 'Default', kind: 'default' }
    return null
  }

  useEffect(() => {
    onCapturingChange(capturing !== null)
    if (!capturing) return
    const onKey = (e: KeyboardEvent) => {
      e.preventDefault()
      if (e.key === 'Escape') return setCapturing(null)
      const combo = comboFromEvent(e)
      if (!combo) return
      onRebind(capturing, combo)
      setCapturing(null)
    }
    window.addEventListener('keydown', onKey, { capture: true })
    return () => window.removeEventListener('keydown', onKey, { capture: true })
  }, [capturing, onRebind, onCapturingChange])

  return (
    <section className="panel">
      <h2>Keyboard shortcuts</h2>
      <label className="profile-select">
        <span>Coming from another editor? Switch in one step:</span>
        <select value={profileId} onChange={(e) => onProfile(e.target.value)}>
          {PROFILES.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
        {customized && <em className="hint">customized</em>}
      </label>

      {conflict && (
        <div className="conflict" role="status">
          <span>
            <kbd>{prettyCombo(conflict.combo)}</kbd> was used for{' '}
            {conflict.takenFrom.map((a) => `“${LABEL[a]}”`).join(', ')} – that action has no key now.
          </span>
          <span className="conflict-actions">
            <button onClick={onUndoConflict}>Undo</button>
            <button onClick={onDismissConflict} aria-label="Dismiss">
              ×
            </button>
          </span>
        </div>
      )}

      <table className="shortcut-table">
        <tbody>
          {ACTIONS.map((a) => (
            <tr key={a.id}>
              <td>
                {a.label}
                {(() => {
                  const o = origin(a.id)
                  return o && <span className={`key-origin ${o.kind}`}>{o.label}</span>
                })()}
              </td>
              <td>
                <button className="key-button" onClick={() => setCapturing(a.id)}>
                  {capturing === a.id
                    ? 'Press a key… (Esc to cancel)'
                    : keymap[a.id].length
                      ? keymap[a.id].map(prettyCombo).join(' / ')
                      : '—'}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {profile.source && (
        <p className="hint">
          Tags show where a key comes from: <strong>{profile.short}</strong> = same default as in {profile.short} (checked
          against{' '}
          <a href={profile.source.url} target="_blank" rel="noreferrer">
            {profile.source.label}
          </a>
          ), <strong>Default</strong> = our own action with no {profile.short} equivalent.
        </p>
      )}
    </section>
  )
}
