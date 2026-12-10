// Die einzelnen Regler, die ein Preset bündelt.
// Jeder Regler hat einen neutralen Wert: Steht alles auf neutral, sieht das Bild aus wie das Original.

export type ParamId =
  | 'exposure'
  | 'contrast'
  | 'saturation'
  | 'temperature'
  | 'tint'
  | 'fade'
  | 'shadowsTint'
  | 'highlightsTint'
  | 'sepia'
  | 'vignette'
  | 'grain'

export type GradeParams = Record<ParamId, number>

export interface ParamMeta {
  id: ParamId
  label: string
  min: number
  max: number
  step: number
  neutral: number
  group: 'Light' | 'Color' | 'Effects'
}

export const PARAMS: ParamMeta[] = [
  { id: 'exposure', label: 'Exposure', min: -2, max: 2, step: 0.01, neutral: 0, group: 'Light' },
  { id: 'contrast', label: 'Contrast', min: -1, max: 1, step: 0.01, neutral: 0, group: 'Light' },
  { id: 'fade', label: 'Fade (lifted blacks)', min: 0, max: 1, step: 0.01, neutral: 0, group: 'Light' },
  { id: 'saturation', label: 'Saturation', min: -1, max: 1, step: 0.01, neutral: 0, group: 'Color' },
  { id: 'temperature', label: 'Temperature', min: -1, max: 1, step: 0.01, neutral: 0, group: 'Color' },
  { id: 'tint', label: 'Tint', min: -1, max: 1, step: 0.01, neutral: 0, group: 'Color' },
  // -1 = teal/blau, +1 = orange/warm
  { id: 'shadowsTint', label: 'Shadows warm/cool', min: -1, max: 1, step: 0.01, neutral: 0, group: 'Color' },
  { id: 'highlightsTint', label: 'Highlights warm/cool', min: -1, max: 1, step: 0.01, neutral: 0, group: 'Color' },
  { id: 'sepia', label: 'Sepia', min: 0, max: 1, step: 0.01, neutral: 0, group: 'Effects' },
  { id: 'vignette', label: 'Vignette', min: 0, max: 1, step: 0.01, neutral: 0, group: 'Effects' },
  { id: 'grain', label: 'Grain', min: 0, max: 1, step: 0.01, neutral: 0, group: 'Effects' },
]

export const PARAM_BY_ID = Object.fromEntries(PARAMS.map((p) => [p.id, p])) as Record<ParamId, ParamMeta>

export const NEUTRAL: GradeParams = Object.fromEntries(PARAMS.map((p) => [p.id, p.neutral])) as GradeParams

export function isNeutral(id: ParamId, value: number): boolean {
  return Math.abs(value - PARAM_BY_ID[id].neutral) < 1e-3
}
