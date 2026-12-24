import type { MotionValue } from 'motion/react'
import { useEffect, useRef } from 'react'
import { seededRandom } from '../lib/random'

interface CapizProps {
  /** Panes across. A function receives the width in CSS pixels. */
  columns: number | ((width: number) => number)
  /** Position of the light: 0 to 1 across and down the canvas. It may sit outside. */
  lightX: MotionValue<number>
  lightY: MotionValue<number>
  /** Strength of the light, 0 to 1. */
  glow: MotionValue<number>
  /** Reach of the light, as a share of the width. */
  spread?: number
  /** 0 is daylight on shell, 1 is a lamp behind it. */
  warmth?: number
  seed?: number
  className?: string
}

type Rgb = readonly [number, number, number]

/** The colours that slide across shell as it turns: cream, sea, rose, leaf. */
const nacre: readonly Rgb[] = [
  [255, 240, 216],
  [178, 222, 238],
  [246, 192, 220],
  [204, 236, 196],
]
const lamp: Rgb = [255, 224, 178]

function shellColour(position: number, warm: number): string {
  const wrapped = ((position % 1) + 1) % 1
  const scaled = wrapped * nacre.length
  const from = nacre[Math.floor(scaled) % nacre.length]!
  const to = nacre[(Math.floor(scaled) + 1) % nacre.length]!
  const mix = scaled % 1
  const channel = (i: 0 | 1 | 2) => {
    const shell = from[i] + (to[i] - from[i]) * mix
    return Math.round(shell + (lamp[i] - shell) * warm)
  }
  return `rgb(${channel(0)} ${channel(1)} ${channel(2)})`
}

/** Faint growth rings, a mottled sheen and a darker rim. Drawn once per size and reused. */
function shellTexture(size: number, random: () => number): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = Math.max(1, Math.round(size))
  const ctx = canvas.getContext('2d')!

  for (let blot = 0; blot < 7; blot++) {
    const x = random() * size
    const y = random() * size
    const radius = size * (0.2 + random() * 0.4)
    const sheen = ctx.createRadialGradient(x, y, 0, x, y, radius)
    const light = random() > 0.4
    sheen.addColorStop(0, light ? 'rgb(255 255 255 / 0.3)' : 'rgb(48 52 70 / 0.2)')
    sheen.addColorStop(1, light ? 'rgb(255 255 255 / 0)' : 'rgb(48 52 70 / 0)')
    ctx.fillStyle = sheen
    ctx.fillRect(0, 0, size, size)
  }

  // The rings share a centre well outside the pane, so they read as shell and not as wood.
  const cx = size * (random() < 0.5 ? -0.9 : 1.9)
  const cy = size * (random() * 1.6 - 0.3)
  for (let radius = size * 0.4; radius < size * 2.8; radius += size * (0.05 + random() * 0.13)) {
    ctx.strokeStyle = random() > 0.4 ? 'rgb(255 255 255 / 0.13)' : 'rgb(60 62 84 / 0.09)'
    ctx.lineWidth = size * (0.012 + random() * 0.05)
    ctx.beginPath()
    ctx.arc(cx, cy, radius, 0, Math.PI * 2)
    ctx.stroke()
  }

  const rim = ctx.createRadialGradient(size / 2, size / 2, size * 0.34, size / 2, size / 2, size * 0.78)
  rim.addColorStop(0, 'rgb(20 20 30 / 0)')
  rim.addColorStop(1, 'rgb(20 20 30 / 0.42)')
  ctx.fillStyle = rim
  ctx.fillRect(0, 0, size, size)
  return canvas
}

/**
 * A lattice of capiz shell panes. Each pane sits at its own slight angle, so they catch
 * a moving light one after another. It redraws only when the light changes and only while
 * it is on screen.
 */
export function Capiz({
  columns,
  lightX,
  lightY,
  glow,
  spread = 0.4,
  warmth = 0,
  seed = 7,
  className,
}: CapizProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    let cell = 0
    let across = 0
    let down = 0
    let textures: HTMLCanvasElement[] = []
    let panes: { tiltX: number; tiltY: number; hue: number; tone: number; texture: number }[] = []
    let frame = 0
    let onScreen = true

    const draw = () => {
      frame = 0
      const { width, height } = canvas
      if (!width || !height) return
      ctx.clearRect(0, 0, width, height)

      const lx = lightX.get() * width
      const ly = lightY.get() * height
      const reach = spread * width
      const strength = glow.get()
      const gap = Math.max(2, cell * 0.05)
      const size = cell - gap
      // Whole panes sit on the bottom edge. A cut row, if any, is at the top.
      const top = height - down * cell

      for (let row = 0; row < down; row++) {
        for (let column = 0; column < across; column++) {
          const pane = panes[row * across + column]!
          const x = column * cell + gap / 2
          const y = top + row * cell + gap / 2
          const dx = (x + size / 2 - lx) / reach
          const dy = (y + size / 2 - ly) / reach
          const near = Math.exp(-(dx * dx + dy * dy) * 1.15)
          const catching = 0.5 + 0.5 * Math.sin(pane.hue * 6.28 + (dx * pane.tiltX + dy * pane.tiltY) * 3.2)
          const bright = Math.min(1, strength * near * (0.36 + 0.84 * catching) * pane.tone)

          const hue = pane.hue + dx * 0.4 + dy * 0.25
          const warm = warmth * near * near
          const fill = ctx.createLinearGradient(
            x + size * (0.5 - pane.tiltX * 0.5),
            y + size * (0.5 - pane.tiltY * 0.5),
            x + size * (0.5 + pane.tiltX * 0.5),
            y + size * (0.5 + pane.tiltY * 0.5),
          )
          fill.addColorStop(0, shellColour(hue, warm))
          fill.addColorStop(1, shellColour(hue + 0.3, warm))

          ctx.globalAlpha = 0.045 + 0.9 * bright
          ctx.fillStyle = fill
          ctx.fillRect(x, y, size, size)
          ctx.globalAlpha = Math.min(1, 0.08 + 0.95 * bright)
          ctx.drawImage(textures[pane.texture]!, x, y, size, size)
        }
      }
      ctx.globalAlpha = 1
    }

    const schedule = () => {
      if (!frame && onScreen) frame = requestAnimationFrame(draw)
    }

    const measure = () => {
      const width = canvas.clientWidth
      const height = canvas.clientHeight
      if (!width || !height) return
      const density = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * density)
      canvas.height = Math.round(height * density)

      const random = seededRandom(seed)
      across = typeof columns === 'function' ? columns(width) : columns
      cell = canvas.width / across
      down = Math.ceil(canvas.height / cell)
      textures = Array.from({ length: 6 }, () => shellTexture(cell, random))
      panes = Array.from({ length: across * down }, () => {
        const angle = random() * Math.PI * 2
        return {
          tiltX: Math.cos(angle),
          tiltY: Math.sin(angle),
          hue: random(),
          tone: 0.72 + random() * 0.28,
          texture: Math.floor(random() * textures.length),
        }
      })
      draw()
    }

    const resize = new ResizeObserver(measure)
    resize.observe(canvas)
    const visibility = new IntersectionObserver(([entry]) => {
      onScreen = entry?.isIntersecting ?? false
      schedule()
    })
    visibility.observe(canvas)
    const stops = [lightX, lightY, glow].map((value) => value.on('change', schedule))

    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      visibility.disconnect()
      for (const stop of stops) stop()
    }
  }, [columns, lightX, lightY, glow, spread, warmth, seed])

  return <canvas ref={canvasRef} aria-hidden="true" className={className} />
}
