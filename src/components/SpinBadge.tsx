import { animate, motion, useInView, useMotionValue, useReducedMotion, useTransform, type MotionValue } from 'motion/react'
import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import type { Badge } from '../data/experience'
import { resolveAsset } from '../lib/media'
import { restingTurn } from '../lib/spin'

/** Degrees turned per pixel dragged. */
const GRIP = 1.5
/** Slices between the two faces. Together they are the rim you see while it turns. */
const RIM = [-3, -2, -1, 0, 1, 2, 3]

/** A company's logo on a coin. Drag or flick it to spin it, or tap it to turn it over. */
export function SpinBadge({ badge }: { badge: Badge }) {
  const button = useRef<HTMLButtonElement>(null)
  const still = useReducedMotion() ?? false
  const seen = useInView(button, { once: true, amount: 1 })
  const turn = useMotionValue(0)
  const dragged = useRef(false)

  // The light stays put, so a face darkens and a shine crosses it as it turns away.
  const away = useTransform(turn, (degrees) => Math.sin((degrees * Math.PI) / 180))
  const shade = useTransform(away, (amount) => Math.abs(amount) * 0.4)
  const shine = useTransform(away, (amount) => Math.min(1, Math.abs(amount) * 3))
  const gloss = useTransform(away, [-1, 1], ['-40%', '40%'])

  // One turn as it scrolls into view shows that it can spin.
  useEffect(() => {
    if (!seen || still) return
    const intro = animate(turn, [-360, 0], { type: 'spring', stiffness: 38, damping: 11 })
    return () => intro.stop()
  }, [seen, still, turn])

  const settleAt = (target: number, velocity = 0) => {
    if (still) turn.jump(target)
    else animate(turn, target, { type: 'spring', stiffness: 32, damping: 9, velocity })
  }

  return (
    <motion.button
      ref={button}
      type="button"
      aria-label={`Spin the ${badge.name} badge`}
      className="size-20 cursor-grab touch-pan-y rounded-full select-none [perspective:26rem] active:cursor-grabbing"
      onPointerDown={() => {
        dragged.current = false
      }}
      onPanStart={() => {
        dragged.current = true
        turn.stop()
      }}
      onPan={(_, info) => turn.set(turn.get() + info.delta.x * GRIP)}
      onPanEnd={(_, info) => {
        const velocity = info.velocity.x * GRIP
        settleAt(restingTurn(turn.get(), velocity), velocity)
      }}
      onClick={() => {
        // A drag also ends in a click. The keyboard sends a click with no pointer before it.
        if (dragged.current) dragged.current = false
        else settleAt(restingTurn(turn.get(), 0) + 180)
      }}
    >
      <motion.span className="relative block size-full [transform-style:preserve-3d]" style={{ rotateY: turn }}>
        {RIM.map((depth) => (
          <span
            key={depth}
            className="absolute inset-0 rounded-full bg-[linear-gradient(90deg,#77777f,#d9d9de_30%,#8b8b93_60%,#ececf0)]"
            style={{ transform: `translateZ(${depth}px)` }}
          />
        ))}
        <Face style={{ background: badge.background }} z="translateZ(4px)" shade={shade} shine={shine} gloss={gloss}>
          <img
            src={resolveAsset(badge.logoUrl)}
            alt=""
            draggable={false}
            className="pointer-events-none"
            style={{ width: `${badge.logoWidth * 100}%` }}
          />
        </Face>
        <Face
          style={{ background: badge.back.background }}
          z="rotateY(180deg) translateZ(4px)"
          shade={shade}
          shine={shine}
          gloss={gloss}
        >
          <span className="text-center text-[0.8125rem] leading-tight font-medium text-white">
            {badge.back.lines.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </span>
        </Face>
      </motion.span>
    </motion.button>
  )
}

interface FaceProps {
  z: string
  style: CSSProperties
  shade: MotionValue<number>
  shine: MotionValue<number>
  gloss: MotionValue<string>
  children: ReactNode
}

function Face({ z, style, shade, shine, gloss, children }: FaceProps) {
  return (
    <span
      aria-hidden="true"
      className="absolute inset-0 grid place-items-center overflow-hidden rounded-full shadow-[inset_0_0_0_1px_rgb(0_0_0/0.14)] [backface-visibility:hidden]"
      style={{ ...style, transform: z }}
    >
      {children}
      <motion.span className="absolute inset-0 bg-black" style={{ opacity: shade }} />
      <motion.span
        className="absolute inset-y-0 -inset-x-1/2 bg-[linear-gradient(105deg,transparent_42%,rgb(255_255_255/0.65)_50%,transparent_58%)]"
        style={{ x: gloss, opacity: shine }}
      />
    </span>
  )
}
