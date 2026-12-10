import { useEffect, useRef, useState, type PointerEvent, type RefObject } from 'react'
import { GradeRenderer } from '../engine/GradeRenderer'
import { createTestPattern } from '../engine/testPattern'
import type { GradeParams } from '../grading/params'

interface Props {
  params: GradeParams
  compare: boolean
  split: number
  onSplitChange: (v: number) => void
  videoRef: RefObject<HTMLVideoElement | null>
  videoUrl: string | null
  onVideoError: () => void
  onPlayingChange: (playing: boolean) => void
}

export function Viewer({ params, compare, split, onSplitChange, videoRef, videoUrl, onVideoError, onPlayingChange }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [error, setError] = useState<string | null>(null)

  // Die Render-Schleife liest immer die neuesten Werte aus Refs, statt bei jeder Änderung neu zu starten.
  const live = useRef({ params, compare, split, videoUrl })
  live.current = { params, compare, split, videoUrl }

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    let renderer: GradeRenderer
    try {
      renderer = new GradeRenderer(canvas)
    } catch (e) {
      setError((e as Error).message)
      return
    }
    const pattern = createTestPattern()
    let raf = 0
    const start = performance.now()

    const tick = () => {
      const t = (performance.now() - start) / 1000
      const { params, compare, split, videoUrl } = live.current
      const v = videoRef.current
      if (videoUrl && v && v.readyState >= 2 && v.videoWidth > 0) {
        renderer.render(v, v.videoWidth, v.videoHeight, params, { time: t, compare, split })
      } else {
        pattern.draw(t)
        renderer.render(pattern.canvas, pattern.canvas.width, pattern.canvas.height, params, { time: t, compare, split })
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [videoRef])

  const updateSplit = (e: PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    onSplitChange(Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)))
  }

  return (
    <div className="viewer">
      {error ? (
        <div className="viewer-error">{error}</div>
      ) : (
        <canvas
          ref={canvasRef}
          className={compare ? 'viewer-canvas comparing' : 'viewer-canvas'}
          onPointerDown={(e) => {
            if (!compare) return
            e.currentTarget.setPointerCapture(e.pointerId)
            updateSplit(e)
          }}
          onPointerMove={(e) => {
            if (compare && e.currentTarget.hasPointerCapture(e.pointerId)) updateSplit(e)
          }}
        />
      )}
      {compare && (
        <>
          <span className="viewer-label left">Before</span>
          <span className="viewer-label right">After</span>
        </>
      )}
      {/* muted + autoPlay: Browser erlauben stummes Autoplay, so läuft die Demo sofort.
          Play/Pause-Zustand kommt aus den Video-Events, damit Button und Video nie auseinanderlaufen. */}
      <video
        ref={videoRef}
        src={videoUrl ?? undefined}
        muted
        loop
        autoPlay
        playsInline
        onPlay={() => onPlayingChange(true)}
        onPause={() => onPlayingChange(false)}
        onEmptied={() => onPlayingChange(false)}
        onError={onVideoError}
        style={{ display: 'none' }}
      />
    </div>
  )
}
