import { NEUTRAL, type GradeParams, type ParamId } from './params'
import { PRESET_BY_ID } from './presets'

// Der Zustand, den die Oberfläche hält. Die tatsächlichen Reglerwerte werden daraus berechnet:
//   effektiv = neutral + (Preset - neutral) * Stärke, danach manuelle Änderungen obendrauf.
// So bleibt "ein Klick + ein Regler" der Normalfall, und wer will, kann trotzdem jeden Wert anfassen.

export interface GradeState {
  presetId: string
  intensity: number // 0..1
  overrides: Partial<GradeParams>
}

export const INITIAL_GRADE: GradeState = {
  presetId: 'original',
  intensity: 1,
  overrides: {},
}

export function resolveGrade(state: GradeState): GradeParams {
  const preset = PRESET_BY_ID[state.presetId]
  const out = { ...NEUTRAL }
  for (const id of Object.keys(out) as ParamId[]) {
    const target = preset?.values[id] ?? NEUTRAL[id]
    out[id] = NEUTRAL[id] + (target - NEUTRAL[id]) * state.intensity
    const manual = state.overrides[id]
    if (manual !== undefined) out[id] = manual
  }
  return out
}

export type ParamSource = 'neutral' | 'preset' | 'manual'

export function paramSource(state: GradeState, id: ParamId): ParamSource {
  if (state.overrides[id] !== undefined) return 'manual'
  if (PRESET_BY_ID[state.presetId]?.values[id] !== undefined) return 'preset'
  return 'neutral'
}
