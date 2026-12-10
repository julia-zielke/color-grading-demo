import { useEffect, useRef } from 'react'
import { comboFromEvent, type ActionId, type Keymap } from './keymaps'

// Hört global auf Tastendrücke und ruft die passende Aktion auf.
// Wird in Eingabefeldern ignoriert, damit Tippen und Regler nicht kollidieren.
export function useShortcuts(keymap: Keymap, handlers: Partial<Record<ActionId, () => void>>, enabled = true) {
  const handlersRef = useRef(handlers)
  handlersRef.current = handlers

  useEffect(() => {
    if (!enabled) return
    const lookup = new Map<string, ActionId>()
    for (const [action, combos] of Object.entries(keymap) as [ActionId, string[]][]) {
      for (const c of combos) lookup.set(c, action)
    }

    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return
      const combo = comboFromEvent(e)
      if (!combo) return
      const action = lookup.get(combo)
      if (!action) return
      e.preventDefault()
      handlersRef.current[action]?.()
    }

    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [keymap, enabled])
}
