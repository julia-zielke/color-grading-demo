// Animiertes Testbild, solange noch kein Video geladen ist.
// Enthält Himmel, Hauttöne, gesättigte Farben und eine Graustufenleiste –
// damit sieht man sofort, was ein Preset mit Licht und Farbe macht.
// TODO: Für die veröffentlichte Demo einen lizenzfreien Clip nach public/ legen (z. B. von Pexels, Lizenz prüfen).

export function createTestPattern(width = 1280, height = 720) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('2D canvas not available.')

  function draw(t: number) {
    const sky = ctx!.createLinearGradient(0, 0, 0, height * 0.75)
    sky.addColorStop(0, '#3a6ea5')
    sky.addColorStop(1, '#f2c48d')
    ctx!.fillStyle = sky
    ctx!.fillRect(0, 0, width, height)

    // Sonne
    ctx!.fillStyle = '#ffe9a8'
    ctx!.beginPath()
    ctx!.arc(width * 0.75, height * 0.32 + Math.sin(t * 0.5) * 10, 70, 0, Math.PI * 2)
    ctx!.fill()

    // Hügel
    ctx!.fillStyle = '#4f7a3a'
    ctx!.beginPath()
    ctx!.moveTo(0, height * 0.7)
    for (let x = 0; x <= width; x += 20) {
      ctx!.lineTo(x, height * 0.68 + Math.sin(x * 0.006 + t * 0.3) * 25)
    }
    ctx!.lineTo(width, height)
    ctx!.lineTo(0, height)
    ctx!.fill()

    // Hauttöne und gesättigte Farben
    const swatches = ['#f1c27d', '#e0ac69', '#c68642', '#8d5524', '#e63946', '#2a9d8f', '#ffb703', '#7b2cbf']
    swatches.forEach((c, i) => {
      ctx!.fillStyle = c
      const x = 80 + i * 70
      const y = height * 0.18 + Math.sin(t + i * 0.7) * 12
      ctx!.beginPath()
      ctx!.arc(x, y, 26, 0, Math.PI * 2)
      ctx!.fill()
    })

    // Graustufenleiste
    const steps = 16
    const bw = width / steps
    for (let i = 0; i < steps; i++) {
      const v = Math.round((i / (steps - 1)) * 255)
      ctx!.fillStyle = `rgb(${v},${v},${v})`
      ctx!.fillRect(i * bw, height - 48, bw + 1, 48)
    }
  }

  return { canvas, draw }
}
