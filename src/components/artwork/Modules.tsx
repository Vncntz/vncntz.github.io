import { motion, type Transition } from 'motion/react'
import { useId, type ReactNode } from 'react'
import type { Block, Palette, Scene } from './modules.scenes'

/*
 * Isometric blocks for the agency systems: separate modules on one base, with people
 * or documents moving along the tracks between them. The layouts are in modules.scenes.ts.
 */

const UNIT = 46
const COS = Math.cos(Math.PI / 6) * UNIT
const SIN = Math.sin(Math.PI / 6) * UNIT

/** Grid position to screen position. One unit of z is one block of height. */
const iso = (x: number, y: number, z = 0): [number, number] => [(x - y) * COS, (x + y) * SIN - z * UNIT]
const points = (...corners: [number, number][]) => corners.map((c) => c.map((n) => n.toFixed(1)).join(',')).join(' ')

const wave = (order: number): Transition => ({
  duration: 3.2,
  delay: order * 0.22,
  repeat: Infinity,
  ease: 'easeInOut',
})

export function Modules({ scene, active }: { scene: Scene; active: boolean }) {
  const { blocks, tracks, walks, traveller, palette } = scene
  const id = useId()
  const order = [...blocks].sort((a, b) => a.x + a.y - b.x - b.y)

  return (
    <svg viewBox="-330 -150 660 371" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="size-full">
      <defs>
        <linearGradient id={`${id}-floor`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f3f6f9" />
          <stop offset="1" stopColor="#c3cfdb" />
        </linearGradient>
        <linearGradient id={`${id}-shade`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#50657d" stopOpacity="0.34" />
          <stop offset="1" stopColor="#50657d" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect x="-700" y="-400" width="1400" height="900" fill={`url(#${id}-floor)`} />

      <g transform="translate(-8 -96)">
        {/* Base plate */}
        <polygon points={points(iso(-0.8, -0.8), iso(8.8, -0.8), iso(8.8, 8.8), iso(-0.8, 8.8))} fill="#ffffff" opacity="0.62" />
        <polygon points={points(iso(-0.8, 8.8), iso(8.8, 8.8), iso(8.8, 8.8, -0.16), iso(-0.8, 8.8, -0.16))} fill="#a9b9c9" />
        <polygon points={points(iso(8.8, -0.8), iso(8.8, 8.8), iso(8.8, 8.8, -0.16), iso(8.8, -0.8, -0.16))} fill="#92a5b8" />
        <g stroke="#b9c7d5" strokeWidth="1">
          {Array.from({ length: 10 }, (_, n) => n - 0.5).map((n) => (
            <g key={n}>
              <line {...segment(iso(n, -0.8), iso(n, 8.8))} opacity="0.55" />
              <line {...segment(iso(-0.8, n), iso(8.8, n))} opacity="0.55" />
            </g>
          ))}
        </g>
        {tracks.map((track, n) => (
          <polyline
            key={n}
            points={points(...track.map(([x, y]) => iso(x, y)))}
            fill="none"
            stroke={palette.mark}
            strokeOpacity="0.32"
            strokeWidth="7"
            strokeLinejoin="round"
          />
        ))}

        {order.map((block, n) => (
          <g key={n}>
            <Shadow block={block} fill={`url(#${id}-shade)`} />
            <motion.g
              initial={false}
              animate={active ? { y: [0, block.accent ? -14 : -9, 0] } : { y: 0 }}
              transition={active ? wave(n) : { duration: 0.5 }}
            >
              <BlockShape block={block} palette={palette} />
            </motion.g>
          </g>
        ))}
        {active &&
          walks.map((n, order) => (
            <Traveller key={order} kind={traveller} track={tracks[n]!} delay={order * 0.8} palette={palette} />
          ))}
      </g>
    </svg>
  )
}

function segment(a: [number, number], b: [number, number]) {
  return { x1: a[0], y1: a[1], x2: b[0], y2: b[1] }
}

function Shadow({ block: { x, y, w, d, h }, fill }: { block: Block; fill: string }) {
  const s = 0.35 + h * 0.75
  return (
    <polygon
      points={points(iso(x, y + d), iso(x + w, y + d), iso(x + w, y), iso(x + w + s, y + s * 0.4), iso(x + w + s, y + d + s * 0.4), iso(x + s, y + d + s * 0.4))}
      fill={fill}
    />
  )
}

function BlockShape({ block: { x, y, w, d, h, accent, face }, palette }: { block: Block; palette: Palette }) {
  const top = accent ? palette.top : '#ffffff'
  const left = accent ? palette.left : '#d3dde7'
  const right = accent ? palette.right : '#adbccb'
  const mark = accent ? '#ffffff' : palette.mark

  // Lets the face be drawn flat, in a 0 to 100 square, and laid onto the top.
  const [ox, oy] = iso(x, y, h)
  const lay = `matrix(${((COS * w) / 100).toFixed(4)} ${((SIN * w) / 100).toFixed(4)} ${((-COS * d) / 100).toFixed(4)} ${((SIN * d) / 100).toFixed(4)} ${ox.toFixed(1)} ${oy.toFixed(1)})`

  return (
    <g>
      <polygon points={points(iso(x, y + d, h), iso(x + w, y + d, h), iso(x + w, y + d), iso(x, y + d))} fill={left} />
      <polygon points={points(iso(x + w, y, h), iso(x + w, y + d, h), iso(x + w, y + d), iso(x + w, y))} fill={right} />
      <polygon points={points(iso(x, y, h), iso(x + w, y, h), iso(x + w, y + d, h), iso(x, y + d, h))} fill={top} />
      <polyline
        points={points(iso(x, y + d, h), iso(x + w, y + d, h), iso(x + w, y, h))}
        fill="none"
        stroke="#ffffff"
        strokeOpacity={accent ? 0.45 : 0.9}
        strokeWidth="1.5"
      />
      <g transform={lay} fill={mark} color={mark}>
        {faces[face]}
      </g>
    </g>
  )
}

const faces: Record<Block['face'], ReactNode> = {
  people: (
    <>
      <circle cx="50" cy="34" r="13" />
      <path d="M24 74a26 22 0 0 1 52 0z" />
      <circle cx="22" cy="42" r="8" opacity="0.55" />
      <path d="M6 70a16 15 0 0 1 22-13 32 30 0 0 0-8 13z" opacity="0.55" />
      <circle cx="78" cy="42" r="8" opacity="0.55" />
      <path d="M94 70a16 15 0 0 0-22-13 32 30 0 0 1 8 13z" opacity="0.55" />
    </>
  ),
  calendar: (
    <>
      <rect x="16" y="16" width="68" height="13" rx="3" />
      {[0, 1, 2, 3].flatMap((column) =>
        [0, 1, 2].map((row) => (
          <rect
            key={`${column}${row}`}
            x={16 + column * 18}
            y={37 + row * 17}
            width="14"
            height="12"
            rx="2.5"
            opacity={(column + row * 2) % 3 === 0 ? 0.85 : 0.22}
          />
        )),
      )}
    </>
  ),
  bars: (
    <>
      {[30, 46, 38, 62].map((height, n) => (
        <rect key={n} x={18 + n * 17} y={82 - height} width="12" height={height} rx="2.5" opacity={0.4 + n * 0.2} />
      ))}
    </>
  ),
  list: (
    <>
      {[0, 1, 2].map((row) => (
        <g key={row}>
          <circle cx="24" cy={27 + row * 23} r="7" opacity="0.8" />
          <rect x="38" y={22 + row * 23} width={row === 1 ? 32 : 44} height="10" rx="4" opacity="0.28" />
        </g>
      ))}
    </>
  ),
  document: (
    <>
      <path d="M28 12h32l16 16v60H28z" opacity="0.2" />
      {[42, 54, 66].map((y, row) => (
        <rect key={y} x="37" y={y} width={row === 2 ? 18 : 30} height="6" rx="3" opacity="0.8" />
      ))}
    </>
  ),
  lock: (
    <>
      <path d="M34 48V36a16 16 0 0 1 32 0v12" fill="none" stroke="currentColor" strokeWidth="9" />
      <rect x="24" y="46" width="52" height="38" rx="7" />
    </>
  ),
  approve: <path d="M24 52 43 70 78 30" fill="none" stroke="currentColor" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" />,
}

interface TravellerProps {
  kind: Scene['traveller']
  track: [number, number][]
  delay: number
  palette: Palette
}

function Traveller({ kind, track, delay, palette }: TravellerProps) {
  const stops = track.map(([x, y]) => iso(x, y))
  return (
    <motion.g
      initial={{ x: stops[0]![0], y: stops[0]![1], opacity: 0 }}
      animate={{
        x: stops.map((stop) => stop[0]),
        y: stops.map((stop) => stop[1]),
        opacity: [0, ...stops.slice(1, -1).map(() => 1), 0],
      }}
      transition={{ duration: 2.6, delay, repeat: Infinity, repeatDelay: 0.6, ease: 'easeInOut' }}
    >
      <ellipse cx="0" cy="1" rx="8" ry="4" fill={palette.right} opacity="0.25" />
      {kind === 'person' ? (
        <g fill={palette.mark}>
          <path d="M-6 0a6 7 0 0 1 12 0z" />
          <circle cx="0" cy="-10" r="4.6" />
        </g>
      ) : (
        <g>
          <path d="M-7-20h9l5 5V0H-7z" fill="#ffffff" stroke={palette.mark} strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M-4-11h8M-4-7h8M-4-3h5" stroke={palette.mark} strokeWidth="1.3" />
        </g>
      )}
    </motion.g>
  )
}
