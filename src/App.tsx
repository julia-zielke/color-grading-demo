import { useEffect, useMemo, useRef, useState } from 'react'
import { AdvancedPanel } from './components/AdvancedPanel'
import { PresetBar } from './components/PresetBar'
import { ShortcutPanel } from './components/ShortcutPanel'
import { Viewer } from './components/Viewer'
import type { ParamId } from './grading/params'
import { PRESETS } from './grading/presets'
import { INITIAL_GRADE, resolveGrade, type GradeState } from './grading/resolve'
import { PROFILE_BY_ID, type ActionId, type Keymap } from './shortcuts/keymaps'
import { useShortcuts } from './shortcuts/useShortcuts'
import { loadShortcutSettings, saveShortcutSettings } from './shortcuts/storage'
import { useFrameDuration } from './engine/frameRate'
import type { ShortcutConflict } from './components/ShortcutPanel'

// Standard-Clip aus public/ (Pexels-Lizenz, Credit wird im UI angezeigt).
// Fällt beim Laden ein Fehler an, zeigt der Viewer das Testbild.
const DEFAULT_CLIP = `${import.meta.env.BASE_URL}clip.mp4`
const DEFAULT_CLIP_CREDIT = { author: 'Jozef Papp', url: 'https://www.pexels.com/video/serene-lake-view-with-misty-morning-reflection-28957350/' }

export default function App() {
  const [grade, setGrade] = useState<GradeState>(INITIAL_GRADE)
  const [advancedOpen, setAdvancedOpen] = useState(false)
  const [compare, setCompare] = useState(false)
  const [split, setSplit] = useState(0.5)
  const [videoUrl, setVideoUrl] = useState<string | null>(DEFAULT_CLIP)
  const [playing, setPlaying] = useState(false)

  // Gemerkte Auswahl laden (einmal beim Start)
  const [saved] = useState(loadShortcutSettings)
  const [profileId, setProfileId] = useState(saved.profileId)
  const [keymap, setKeymap] = useState<Keymap>(saved.keymap)
  const [customized, setCustomized] = useState(saved.customized)
  const [capturingKey, setCapturingKey] = useState(false)
  const [conflict, setConflict] = useState<ShortcutConflict | null>(null)

  useEffect(() => saveShortcutSettings({ profileId, keymap, customized }), [profileId, keymap, customized])

  const videoRef = useRef<HTMLVideoElement>(null)
  const frameDuration = useFrameDuration(videoRef, videoUrl)
  const values = useMemo(() => resolveGrade(grade), [grade])

  // --- Grading ---------------------------------------------------------------
  const selectPreset = (id: string) => setGrade({ presetId: id, intensity: 1, overrides: {} })
  const cyclePreset = (dir: 1 | -1) => {
    const i = PRESETS.findIndex((p) => p.id === grade.presetId)
    selectPreset(PRESETS[(i + dir + PRESETS.length) % PRESETS.length].id)
  }
  const setIntensity = (v: number) => setGrade((g) => ({ ...g, intensity: Math.min(1, Math.max(0, v)) }))
  const setParam = (id: ParamId, v: number) => setGrade((g) => ({ ...g, overrides: { ...g.overrides, [id]: v } }))
  const resetParam = (id: ParamId) =>
    setGrade((g) => {
      const overrides = { ...g.overrides }
      delete overrides[id]
      return { ...g, overrides }
    })

  // --- Playback --------------------------------------------------------------
  const withVideo = (fn: (v: HTMLVideoElement) => void) => {
    const v = videoRef.current
    if (v && videoUrl) fn(v)
  }
  const playPause = () =>
    withVideo((v) => {
      if (v.paused) {
        v.playbackRate = 1
        void v.play()
        setPlaying(true)
      } else {
        v.pause()
        setPlaying(false)
      }
    })
  const step = (dir: 1 | -1) =>
    withVideo((v) => {
      v.pause()
      setPlaying(false)
      v.currentTime = Math.max(0, v.currentTime + dir * frameDuration.current)
    })
  const shuttleForward = () =>
    withVideo((v) => {
      // erneutes Drücken = schneller (1x → 2x → 4x)
      v.playbackRate = v.paused ? 1 : Math.min(4, v.playbackRate * 2)
      void v.play()
      setPlaying(true)
    })
  // TODO: echtes Rückwärts-Abspielen (HTML-Video kann keine negative playbackRate) – vorerst 2 s zurück
  const shuttleBack = () => withVideo((v) => (v.currentTime = Math.max(0, v.currentTime - 2)))
  const shuttleStop = () =>
    withVideo((v) => {
      v.pause()
      setPlaying(false)
    })

  const loadFile = (file: File | undefined) => {
    if (!file) return
    if (videoUrl?.startsWith('blob:')) URL.revokeObjectURL(videoUrl)
    setVideoUrl(URL.createObjectURL(file))
  }

  // --- Shortcuts -------------------------------------------------------------
  const handlers: Partial<Record<ActionId, () => void>> = {
    playPause,
    shuttleBack,
    shuttleStop,
    shuttleForward,
    stepBack: () => step(-1),
    stepForward: () => step(1),
    toggleCompare: () => setCompare((c) => !c),
    prevPreset: () => cyclePreset(-1),
    nextPreset: () => cyclePreset(1),
    intensityDown: () => setIntensity(grade.intensity - 0.1),
    intensityUp: () => setIntensity(grade.intensity + 0.1),
    resetGrade: () => setGrade(INITIAL_GRADE),
  }
  useShortcuts(keymap, handlers, !capturingKey)

  const chooseProfile = (id: string) => {
    setProfileId(id)
    setKeymap(PROFILE_BY_ID[id].keymap)
    setCustomized(false)
    setConflict(null)
  }
  const rebind = (action: ActionId, combo: string) => {
    // War das Kürzel schon vergeben, verliert die andere Aktion es – das zeigen wir an, mit Rückgängig.
    const takenFrom = (Object.keys(keymap) as ActionId[]).filter((a) => a !== action && keymap[a].includes(combo))
    const next = Object.fromEntries(
      Object.entries(keymap).map(([a, combos]) => [a, combos.filter((c) => c !== combo)]),
    ) as Keymap
    next[action] = [combo]
    setConflict(takenFrom.length ? { combo, action, takenFrom, previous: keymap, previousCustomized: customized } : null)
    setKeymap(next)
    setCustomized(true)
  }
  const undoRebind = () => {
    if (!conflict) return
    setKeymap(conflict.previous)
    setCustomized(conflict.previousCustomized)
    setConflict(null)
  }

  return (
    <div className="app">
      <header className="app-header">
        <p className="eyebrow">Prototype · Color grading inspired by ElevenLabs Studio</p>
        <h1>Color grading in one click</h1>
        <p>Six presets with full control underneath, and keyboard shortcuts that feel like home.</p>
      </header>

      <main className="layout">
        <div className="stage">
          <Viewer
            params={values}
            compare={compare}
            split={split}
            onSplitChange={setSplit}
            videoRef={videoRef}
            videoUrl={videoUrl}
            onVideoError={() => setVideoUrl(null)}
            onPlayingChange={setPlaying}
          />
          <div className="transport">
            <button className="primary" onClick={playPause} disabled={!videoUrl}>
              {playing ? 'Pause' : 'Play'}
            </button>
            <button onClick={() => setCompare((c) => !c)} className={compare ? 'active' : ''}>
              Before / after
            </button>
            <label className="file-button">
              Load your own clip
              <input type="file" accept="video/*" onChange={(e) => loadFile(e.target.files?.[0])} />
            </label>
            {!videoUrl && <span className="hint">Showing a test pattern until you load a clip.</span>}
            {videoUrl === DEFAULT_CLIP && (
              <span className="hint">
                Footage:{' '}
                <a href={DEFAULT_CLIP_CREDIT.url} target="_blank" rel="noreferrer">
                  {DEFAULT_CLIP_CREDIT.author} / Pexels
                </a>
              </span>
            )}
          </div>
        </div>

        <aside className="sidebar">
          <PresetBar
            presetId={grade.presetId}
            intensity={grade.intensity}
            hasOverrides={Object.keys(grade.overrides).length > 0}
            onSelect={selectPreset}
            onIntensity={setIntensity}
          />
          <AdvancedPanel
            open={advancedOpen}
            onToggle={() => setAdvancedOpen((o) => !o)}
            state={grade}
            values={values}
            onChange={setParam}
            onResetParam={resetParam}
          />
          <ShortcutPanel
            profileId={profileId}
            keymap={keymap}
            customized={customized}
            onProfile={chooseProfile}
            onRebind={rebind}
            conflict={conflict}
            onUndoConflict={undoRebind}
            onDismissConflict={() => setConflict(null)}
            onCapturingChange={setCapturingKey}
          />
        </aside>
      </main>
    </div>
  )
}
