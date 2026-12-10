import { useEffect, useState } from 'react'
import { PRESETS } from '../grading/presets'
import { resolveGrade } from '../grading/resolve'
import { GradeRenderer } from './GradeRenderer'
import { createBallImage } from './previewImage'

// Vorschaufoto aus public/ (Pexels-Lizenz, Credit im Footer). Lädt es nicht, nehmen wir das gezeichnete Ball-Motiv.
const PREVIEW_PHOTO = `${import.meta.env.BASE_URL}preview.jpg`
const THUMB_W = 320
const THUMB_H = 180

function loadPhoto(): Promise<HTMLCanvasElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      const c = document.createElement('canvas')
      c.width = THUMB_W
      c.height = THUMB_H
      c.getContext('2d')?.drawImage(img, 0, 0, THUMB_W, THUMB_H)
      resolve(c)
    }
    img.onerror = reject
    img.src = PREVIEW_PHOTO
  })
}

// Rendert jedes Preset einmal mit demselben Shader wie der Viewer auf das Vorschaubild.
// So zeigt die Vorschau genau das, was das Preset wirklich macht – keine handgemalten Bilder.
export function renderPresetThumbnails(source: HTMLCanvasElement): Record<string, string> {
  const canvas = document.createElement('canvas')
  const renderer = new GradeRenderer(canvas)
  const out: Record<string, string> = {}
  for (const p of PRESETS) {
    const params = resolveGrade({ presetId: p.id, intensity: 1, overrides: {} })
    renderer.render(source, source.width, source.height, params, { time: 0, compare: false, split: 0.5 })
    out[p.id] = canvas.toDataURL('image/jpeg', 0.9)
  }
  renderer.dispose()
  return out
}

export function usePresetThumbnails(): Record<string, string> {
  const [thumbs, setThumbs] = useState<Record<string, string>>({})
  useEffect(() => {
    let cancelled = false
    loadPhoto()
      .catch(() => createBallImage(THUMB_W, THUMB_H))
      .then((source) => {
        if (cancelled) return
        try {
          setThumbs(renderPresetThumbnails(source))
        } catch {
          // Ohne WebGL bleiben die Karten reine Textkarten
        }
      })
    return () => {
      cancelled = true
    }
  }, [])
  return thumbs
}
