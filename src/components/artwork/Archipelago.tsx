import { useEffect, useRef } from 'react'
import { createScene, HEIGHT, WIDTH, type Scene } from './archipelago.scene'

const FRAME_MS = 1000 / 14
const HOME = { x: 118, y: 84 }

let shared: Scene | undefined
const getScene = () => (shared ??= createScene())

/** Pixel-art island for Bathala. While active, the daylight wanders or follows the pointer. */
export function Archipelago({ active }: { active: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const clock = useRef(4)
  const light = useRef({ ...HOME })
  const pointer = useRef<{ x: number; y: number } | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const scene = getScene()
    const image = ctx.createImageData(WIDTH, HEIGHT)
    const paint = () => {
      scene.paint(image, clock.current, light.current.x, light.current.y)
      ctx.putImageData(image, 0, 0)
    }
    paint()
    if (!active) return

    // The canvas is cropped by object-fit: cover, so undo that crop here.
    const host = canvas.parentElement!
    const onMove = (event: PointerEvent) => {
      const box = canvas.getBoundingClientRect()
      const scale = Math.max(box.width / WIDTH, box.height / HEIGHT)
      pointer.current = {
        x: WIDTH / 2 + (event.clientX - box.left - box.width / 2) / scale,
        y: HEIGHT / 2 + (event.clientY - box.top - box.height / 2) / scale,
      }
    }
    const onLeave = () => (pointer.current = null)
    host.addEventListener('pointermove', onMove)
    host.addEventListener('pointerleave', onLeave)

    let frame = 0
    let last = performance.now()
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick)
      if (now - last < FRAME_MS) return
      const step = Math.min(0.12, (now - last) / 1000)
      last = now
      clock.current += step

      const t = clock.current - 4
      const target = pointer.current ?? {
        x: HOME.x + Math.sin(t * 0.42) * 62,
        y: HOME.y - 12 + Math.cos(t * 0.6) * 26,
      }
      light.current.x += (target.x - light.current.x) * Math.min(1, step * 5)
      light.current.y += (target.y - light.current.y) * Math.min(1, step * 5)
      paint()
    }
    frame = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(frame)
      host.removeEventListener('pointermove', onMove)
      host.removeEventListener('pointerleave', onLeave)
    }
  }, [active])

  return (
    <canvas
      ref={canvasRef}
      width={WIDTH}
      height={HEIGHT}
      aria-hidden="true"
      className="size-full object-cover [image-rendering:pixelated]"
    />
  )
}
