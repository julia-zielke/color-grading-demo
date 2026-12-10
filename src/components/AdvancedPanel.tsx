import { PARAMS, type GradeParams, type ParamId } from '../grading/params'
import { paramSource, type GradeState } from '../grading/resolve'

interface Props {
  open: boolean
  onToggle: () => void
  state: GradeState
  values: GradeParams
  onChange: (id: ParamId, v: number) => void
  onResetParam: (id: ParamId) => void
}

// Zeigt, was hinter einem Preset steckt: welche Regler es bewegt hat (markiert)
// und welche von Hand geändert wurden. Das ist die Geschichte "1 Klick statt 20 Regler", sichtbar gemacht.
export function AdvancedPanel({ open, onToggle, state, values, onChange, onResetParam }: Props) {
  const groups = ['Light', 'Color', 'Effects'] as const

  return (
    <section className="panel">
      <button className="disclosure" onClick={onToggle} aria-expanded={open}>
        {open ? '▾' : '▸'} Advanced – what the preset changed
      </button>
      {open &&
        groups.map((g) => (
          <div key={g} className="param-group">
            <h3>{g}</h3>
            {PARAMS.filter((p) => p.group === g).map((p) => {
              const src = paramSource(state, p.id)
              return (
                <label key={p.id} className={`param param-${src}`}>
                  <span className="param-label">
                    {p.label}
                    {src === 'preset' && <em className="badge">preset</em>}
                    {src === 'manual' && (
                      <button className="badge manual" onClick={() => onResetParam(p.id)} title="Back to preset value">
                        manual ×
                      </button>
                    )}
                  </span>
                  <input
                    type="range"
                    min={p.min}
                    max={p.max}
                    step={p.step}
                    value={values[p.id]}
                    onChange={(e) => onChange(p.id, Number(e.target.value))}
                  />
                  <span className="param-value">{values[p.id].toFixed(2)}</span>
                </label>
              )
            })}
          </div>
        ))}
    </section>
  )
}
