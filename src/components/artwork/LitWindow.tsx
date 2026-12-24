import { useMotionValue, useSpring } from 'motion/react'
import { useEffect } from 'react'
import { follow } from '../../lib/motion'
import { Capiz } from '../Capiz'

const columns = (width: number) => Math.max(5, Math.round(width / 64))

/** A capiz window with one lamp behind it. The lamp drifts, or follows the pointer. */
export function LitWindow({ active }: { active: boolean }) {
  const targetX = useMotionValue(0.32)
  const targetY = useMotionValue(0.7)
  const x = useSpring(targetX, follow)
  const y = useSpring(targetY, follow)
  const glow = useMotionValue(0.8)

  useEffect(() => {
    if (!active) return
    let frame = 0
    const start = performance.now()
    const tick = (now: number) => {
      const t = (now - start) / 1000
      targetX.set(0.5 - Math.cos(t * 0.7 + 1.2) * 0.42)
      targetY.set(0.5 + Math.cos(t * 0.9) * 0.24)
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [active, targetX, targetY])

  return (
    <div className="size-full bg-[#0c0b0d]">
      <Capiz columns={columns} lightX={x} lightY={y} glow={glow} spread={0.34} warmth={0.75} seed={4} className="size-full" />
    </div>
  )
}
