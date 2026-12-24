import { ArrowRight } from 'lucide-react'
import {
  AnimatePresence,
  easeInOut,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react'
import { useRef, useState } from 'react'
import { stages, tools } from '../data/shipping'
import { follow, settle } from '../lib/motion'
import { useMediaQuery } from '../lib/useMediaQuery'
import { Capiz } from './Capiz'
import { ToolIcon } from './ToolIcons'

/** The window's lattice, and the pane each tool sits in as [column, row]. */
interface Lattice {
  columns: number
  rows: number
  panes: Record<string, [number, number]>
  /** Panes across for each stage. They add up to the number of columns. */
  spans?: number[]
}

/** Stages run left to right, so each label sits above its own panes. */
const wide: Lattice = {
  columns: 12,
  rows: 4,
  spans: [2, 5, 2, 3],
  panes: {
    claude: [0, 1],
    java: [2, 2],
    'spring-boot': [3, 1],
    'visual-studio': [4, 3],
    codex: [5, 2],
    antigravity: [6, 0],
    mysql: [8, 2],
    'google-cloud': [9, 1],
    aws: [11, 2],
  },
}

/** Stages run top to bottom. */
const narrow: Lattice = {
  columns: 5,
  rows: 5,
  panes: {
    claude: [1, 0],
    java: [0, 1],
    'spring-boot': [2, 1],
    'visual-studio': [4, 1],
    codex: [1, 2],
    antigravity: [3, 2],
    mysql: [2, 3],
    'google-cloud': [1, 4],
    aws: [3, 4],
  },
}

/* The lamp rests on each tool for this share of its part of the scroll. */
const share = 0.5
const last = tools.length - 1
const holds = tools.flatMap((_, i) => [
  i === 0 ? 0 : (i + (1 - share) / 2) / tools.length,
  i === last ? 1 : (i + (1 + share) / 2) / tools.length,
])
const stops = tools.flatMap((_, i) => [i, i])
const order = tools.map((_, i) => i)

/** A capiz window. One lamp travels behind it, from the first tool to the last. */
export function Shipping() {
  const track = useRef<HTMLDivElement>(null)
  const still = useReducedMotion() ?? false
  const lattice = useMediaQuery('(min-width: 1024px)') ? wide : narrow
  const [current, setCurrent] = useState(0)

  const { scrollYProgress } = useScroll({ target: track, offset: ['start start', 'end end'] })
  const scrolled = useTransform(scrollYProgress, holds, stops, { ease: easeInOut })
  const smooth = useSpring(scrolled, follow)
  const picked = useMotionValue(0)
  const position = still ? picked : smooth
  useMotionValueEvent(position, 'change', (value) => setCurrent(Math.max(0, Math.min(last, Math.round(value)))))

  const goTo = (index: number) => {
    if (still) {
      picked.set(index)
      return
    }
    const element = track.current
    if (!element) return
    const top = element.getBoundingClientRect().top + window.scrollY
    const distance = element.offsetHeight - window.innerHeight
    window.scrollTo({ top: top + (distance * (index + 0.5)) / tools.length, behavior: 'smooth' })
  }

  const tool = tools[current]!

  return (
    <section id="shipping" className="scroll-mt-4 pt-24 sm:pt-36">
      <motion.div
        className="shell"
        initial={{ opacity: 0, y: 44 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '0px 0px -12% 0px' }}
        transition={settle}
      >
        <h2 className="title-section">How I ship</h2>
        <p className="lede mt-6 max-w-[42rem] text-ink-2">
          A feature passes through these tools on its way from a note to a running server. Pick one to see what I use it
          for, and where.
        </p>
      </motion.div>

      <div ref={track} className={still ? 'pt-14' : 'relative h-[380svh]'}>
        <div className={still ? '' : 'sticky top-0 flex h-svh items-center overflow-hidden pt-14'}>
          <div className="shell [--pane:min(calc((100vw-2.5rem)/5),6.5rem,calc((100svh-21.5rem)/5))] lg:[--pane:min(calc((100vw-2.5rem)/12),6.25rem,calc((100svh-18rem)/4))]">
            <div className="mx-auto" style={{ width: `calc(var(--pane) * ${lattice.columns})` }}>
              <StageLabels spans={lattice.spans} active={tool.stage} />
              <Window key={lattice.columns} lattice={lattice} position={position} current={current} onPick={goTo} />
              <Detail tool={tool} />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function StageLabels({ spans, active }: { spans?: number[]; active: string }) {
  const reached = stages.indexOf(active)
  return (
    <ol
      className="mb-3 grid text-[0.9375rem] font-medium lg:mb-4 lg:text-lg"
      style={{ gridTemplateColumns: (spans ?? stages.map(() => 1)).map((span) => `${span}fr`).join(' ') }}
    >
      {stages.map((stage, index) => (
        <li
          key={stage}
          aria-current={stage === active ? 'step' : undefined}
          className={`px-[calc(var(--pane)*0.025)] transition-colors duration-300 ${
            stage === active ? 'text-ink' : 'text-ink-3'
          }`}
        >
          {stage}
          <span aria-hidden="true" className="mt-2 block h-0.5 overflow-hidden rounded-full bg-line">
            <span
              className="block size-full origin-left bg-lit transition-transform duration-500 ease-out"
              style={{ transform: `scaleX(${index <= reached ? 1 : 0})` }}
            />
          </span>
        </li>
      ))}
    </ol>
  )
}

interface WindowProps {
  lattice: Lattice
  position: ReturnType<typeof useMotionValue<number>>
  current: number
  onPick: (index: number) => void
}

function Window({ lattice: { columns, rows, panes }, position, current, onPick }: WindowProps) {
  const centre = (axis: 0 | 1, count: number) => tools.map((tool) => (panes[tool.id]![axis] + 0.5) / count)
  const lightX = useTransform(position, order, centre(0, columns))
  const lightY = useTransform(position, order, centre(1, rows))
  const glow = useMotionValue(0.95)

  return (
    <div className="relative bg-[#0c0b0d]" style={{ aspectRatio: `${columns} / ${rows}` }}>
      <Capiz
        columns={columns}
        lightX={lightX}
        lightY={lightY}
        glow={glow}
        spread={columns === 12 ? 0.15 : 0.32}
        warmth={0.85}
        seed={21}
        className="absolute inset-0 size-full"
      />
      <ol
        className="absolute inset-0 grid"
        style={{ gridTemplateColumns: `repeat(${columns}, 1fr)`, gridTemplateRows: `repeat(${rows}, 1fr)` }}
      >
        {tools.map((tool, index) => {
          const [column, row] = panes[tool.id]!
          const state = index === current ? 'lit' : index < current ? 'passed' : 'ahead'
          return (
            <li key={tool.id} className="@container p-[2.5%]" style={{ gridColumn: column + 1, gridRow: row + 1 }}>
              <button
                type="button"
                onClick={() => onPick(index)}
                aria-label={tool.name}
                aria-current={state === 'lit' ? 'true' : undefined}
                className={`flex size-full flex-col items-center justify-center gap-[8cqw] transition-colors duration-300 ${paneStyle[state]}`}
              >
                <ToolIcon id={tool.id} className="size-[42cqw]" />
                <span className="hidden text-[0.8125rem] leading-none font-medium whitespace-nowrap @min-[5.375rem]:block">
                  {tool.name}
                </span>
              </button>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

/* The window keeps its own colours in both themes, like the other capiz pieces. */
const paneStyle = {
  lit: 'bg-[#ffe0b5] text-[#1d1508] shadow-[0_0_3rem_rgb(255_224_181/0.45)]',
  passed: 'bg-[#4a3b28] text-[#ffe0b5] hover:bg-[#5b4931]',
  ahead: 'bg-[#1b1b1f] text-[#a8a8b0] hover:bg-[#2a2a30] hover:text-white',
}

function Detail({ tool }: { tool: (typeof tools)[number] }) {
  return (
    <div className="relative mt-6 min-h-[12.5rem] lg:mt-8 lg:min-h-[6.5rem]">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.div
          key={tool.id}
          className="grid w-full gap-x-10 gap-y-2 lg:grid-cols-[5fr_7fr]"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -16, transition: { duration: 0.14 } }}
          transition={settle}
        >
          <h3 className="text-[1.875rem] leading-tight tracking-[-0.03em] lg:text-[2.75rem] lg:leading-none">{tool.name}</h3>
          <div>
            <p className="max-w-[36rem] text-ink-2">{tool.use}</p>
            <a
              href={tool.proof.href}
              className="group mt-2 inline-flex items-center gap-1.5 py-1 font-medium text-lit underline-offset-4 hover:underline"
            >
              {tool.proof.label}
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </a>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
