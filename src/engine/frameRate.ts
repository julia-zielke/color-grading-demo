import { useEffect, useRef, type RefObject } from 'react'

// HTML-Video verrät seine Bildrate nicht. Wir messen sie beim Abspielen:
// requestVideoFrameCallback meldet für jedes gezeigte Bild dessen Zeit im Video (mediaTime).
// Der kleinste Abstand zwischen zwei gezeigten Bildern ist die Bilddauer. Nicht der Median: Zeichnet der
// Bildschirm langsamer als das Video läuft, werden Bilder übersprungen und der Abstand verdoppelt sich.
// Ohne diese API (ältere Browser) bleibt es bei 1/30 s.

export const FALLBACK_FRAME = 1 / 30
const SAMPLES = 24

export function useFrameDuration(videoRef: RefObject<HTMLVideoElement | null>, videoUrl: string | null) {
  const frame = useRef(FALLBACK_FRAME)

  useEffect(() => {
    frame.current = FALLBACK_FRAME
    const video = videoRef.current
    if (!video || !videoUrl || !('requestVideoFrameCallback' in video)) return

    let last: number | null = null
    const deltas: number[] = []
    let handle = 0
    let done = false

    const onFrame = (_now: number, meta: VideoFrameCallbackMetadata) => {
      if (last !== null) {
        const d = meta.mediaTime - last
        // nur plausible Abstände (zwischen 120 und 10 fps), Sprünge durch Loop/Seek ignorieren
        if (d > 1 / 120 && d < 1 / 10) deltas.push(d)
      }
      last = meta.mediaTime
      if (deltas.length >= SAMPLES) {
        frame.current = Math.min(...deltas)
        done = true
        return
      }
      handle = video.requestVideoFrameCallback(onFrame)
    }
    handle = video.requestVideoFrameCallback(onFrame)

    return () => {
      if (!done) video.cancelVideoFrameCallback(handle)
    }
  }, [videoRef, videoUrl])

  return frame
}
