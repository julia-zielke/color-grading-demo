import { usePresetThumbnails } from '../engine/presetThumbnails'
import { PRESETS, changedParams } from '../grading/presets'

const PREVIEW_PHOTO_CREDIT = {
  author: 'hasan yılmaz',
  url: 'https://www.pexels.com/photo/solitary-tree-in-green-field-under-blue-sky-31528266/',
}

interface Props {
  presetId: string
  intensity: number
  hasOverrides: boolean
  onSelect: (id: string) => void
  onIntensity: (v: number) => void
}

// Der Normalfall: ein Klick auf ein Preset, ein Regler für die Stärke.
// Jede Karte zeigt eine Vorschau: dasselbe Foto (public/preview.jpg), mit dem echten Shader gerendert.
export function PresetBar({ presetId, intensity, hasOverrides, onSelect, onIntensity }: Props) {
  const thumbs = usePresetThumbnails()
  return (
    <section className="panel">
      <h2>Styles</h2>
      <div className="preset-grid">
        {PRESETS.map((p) => {
          const n = changedParams(p).length
          return (
            <button
              key={p.id}
              className={p.id === presetId ? 'preset active' : 'preset'}
              onClick={() => onSelect(p.id)}
              title={p.description}
            >
              {thumbs[p.id] ? (
                <img className="preset-thumb" src={thumbs[p.id]} alt="" />
              ) : (
                <span className="preset-thumb placeholder" />
              )}
              <span className="preset-name">{p.name}</span>
              <span className="preset-meta">{n === 0 ? 'no changes' : `${n} controls in one click`}</span>
            </button>
          )
        })}
      </div>

      <label className="intensity">
        <span>
          Intensity <strong>{Math.round(intensity * 100)}%</strong>
        </span>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={intensity}
          disabled={presetId === 'original'}
          onChange={(e) => onIntensity(Number(e.target.value))}
        />
      </label>
      {hasOverrides && <p className="hint">Adjusted by hand – the preset is still the starting point.</p>}
      <p className="hint credit">
        Preview photo:{' '}
        <a href={PREVIEW_PHOTO_CREDIT.url} target="_blank" rel="noreferrer">
          {PREVIEW_PHOTO_CREDIT.author} / Pexels
        </a>
      </p>
    </section>
  )
}
