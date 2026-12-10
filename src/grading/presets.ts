import type { GradeParams, ParamId } from './params'

// Ein Preset legt nur die Regler fest, die es verändert. Alles andere bleibt neutral.
// TODO (Gestaltung): Werte am echten Clip feinjustieren – das ist der Teil, der die Demo gut aussehen lässt.

export interface Preset {
  id: string
  name: string
  description: string
  values: Partial<GradeParams>
}

export const PRESETS: Preset[] = [
  {
    id: 'original',
    name: 'Original',
    description: 'No grade.',
    values: {},
  },
  {
    id: 'warm-film',
    name: 'Warm Film',
    description: 'Soft contrast, lifted blacks, warm highlights and a little grain.',
    values: {
      contrast: -0.12,
      fade: 0.12,
      temperature: 0.5,
      highlightsTint: 0.3,
      shadowsTint: 0.1,
      vignette: 0.35,
      grain: 0.25,
    },
  },
  {
    id: 'teal-orange',
    name: 'Teal & Orange',
    description: 'Classic blockbuster split: cool shadows, warm skin tones.',
    values: {
      contrast: 0.2,
      saturation: 0.15,
      shadowsTint: -0.6,
      highlightsTint: 0.35,
      vignette: 0.25,
    },
  },
  {
    id: 'warm-sepia',
    name: 'Warm Sepia',
    description: 'Old photograph: sepia, faded blacks, strong vignette.',
    values: {
      exposure: 0.05,
      contrast: -0.05,
      fade: 0.22,
      saturation: -0.4,
      temperature: 0.25,
      sepia: 0.75,
      vignette: 0.45,
      grain: 0.35,
    },
  },
  {
    id: 'clean-bright',
    name: 'Clean & Bright',
    description: 'Product shots and talking heads: brighter, crisper, neutral.',
    values: {
      exposure: 0.15,
      contrast: 0.12,
      saturation: 0.08,
    },
  },
  {
    id: 'noir',
    name: 'Noir',
    description: 'High-contrast black and white.',
    values: {
      contrast: 0.45,
      saturation: -1,
      exposure: -0.1,
      vignette: 0.6,
      grain: 0.3,
    },
  },
]

export const PRESET_BY_ID = Object.fromEntries(PRESETS.map((p) => [p.id, p])) as Record<string, Preset>

export function changedParams(preset: Preset): ParamId[] {
  return Object.keys(preset.values) as ParamId[]
}
