// Fallback-Vorschaumotiv für die Preset-Karten (falls public/preview.jpg nicht lädt): ein Ball auf einer Fläche.
// Bewusst schlicht: weißer Ball auf grünem Boden vor hellblauem Hintergrund.
// Der weiße Ball zeigt Farbtemperatur und Tönung am klarsten, Blau/Gelb geben dem Bild Farbe.
// Farbverlauf des Balls: Glanzlicht → Hauptfarbe → Schattenseite → Kern
export type BallColors = [highlight: string, main: string, shade: string, core: string]
export const BALL_COLORS: Record<string, BallColors> = {
  orange: ['#ffd9b8', '#f07a45', '#b83f1f', '#4a160a'],
  red: ['#ffc4c4', '#e0323a', '#9c1420', '#3d0408'],
  blue: ['#cfe4ff', '#3a7be0', '#1d4796', '#0a1a3d'],
  yellow: ['#fff6c8', '#f2c230', '#b5841a', '#4a3206'],
  green: ['#d6f5c8', '#4fb33f', '#2a7322', '#0d2a0a'],
  white: ['#ffffff', '#e6e6e6', '#a8a8a8', '#3a3a3a'],
}

export function createBallImage(width = 320, height = 180, colors: BallColors = BALL_COLORS.white): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) return canvas

  const horizon = height * 0.62

  // Hintergrund: hellblau, oben etwas kräftiger
  const wall = ctx.createLinearGradient(0, 0, 0, horizon)
  wall.addColorStop(0, '#8fbce3')
  wall.addColorStop(1, '#d4e7f6')
  ctx.fillStyle = wall
  ctx.fillRect(0, 0, width, horizon)

  // Boden: mittleres Grün, nach vorne dunkler. Deutlich dunkler als der Himmel,
  // damit sich beide auch in Schwarzweiß (Noir) klar voneinander abheben.
  const floor = ctx.createLinearGradient(0, horizon, 0, height)
  floor.addColorStop(0, '#5a9444')
  floor.addColorStop(1, '#2f5a22')
  ctx.fillStyle = floor
  ctx.fillRect(0, horizon, width, height - horizon)

  const r = height * 0.26
  const cx = width * 0.5
  const cy = horizon + height * 0.08 - r

  // Kontaktschatten
  const shadow = ctx.createRadialGradient(cx + r * 0.25, cy + r * 0.98, 0, cx + r * 0.25, cy + r * 0.98, r * 1.3)
  shadow.addColorStop(0, 'rgba(10, 30, 5, 0.6)')
  shadow.addColorStop(1, 'rgba(10, 30, 5, 0)')
  ctx.save()
  ctx.translate(0, cy + r * 0.98)
  ctx.scale(1, 0.25)
  ctx.translate(0, -(cy + r * 0.98))
  ctx.fillStyle = shadow
  ctx.beginPath()
  ctx.arc(cx + r * 0.25, cy + r * 0.98, r * 1.3, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()

  // Ball: Licht von links oben
  const ball = ctx.createRadialGradient(cx - r * 0.4, cy - r * 0.45, r * 0.05, cx, cy, r)
  ball.addColorStop(0, colors[0])
  ball.addColorStop(0.25, colors[1])
  ball.addColorStop(0.75, colors[2])
  ball.addColorStop(1, colors[3])
  ctx.fillStyle = ball
  ctx.beginPath()
  ctx.arc(cx, cy, r, 0, Math.PI * 2)
  ctx.fill()

  return canvas
}
