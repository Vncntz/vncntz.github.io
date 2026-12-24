import { ArrowRight } from 'lucide-react'
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
} from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { stages, type Skill } from '../data/shipping'
import { narrow, panes, wide } from '../lib/lattice'
import { follow, settle } from '../lib/motion'
import { useMediaQuery } from '../lib/useMediaQuery'
import { Capiz } from './Capiz'
import { ToolIcon } from './ToolIcons'

/** A skill in its pane. */
interface Tile {
  skill: Skill
  stage: number
  column: number
  row: number
}

interface Layout {
  columns: number
  rows: number
  /** Panes across for each stage, when they stand side by side. */
  spans?: number[]
  tiles: Tile[]
}

const across = wide.map((pattern) => pattern[0]!.length)
const before = across.map((_, stage) => across.slice(0, stage).reduce((sum, count) => sum + count, 0))

const place = (patterns: string[][], firstColumns: number[]) =>
  stages.flatMap(({ skills }, stage) => {
    const spots = panes(patterns[stage]!, firstColumns[stage])
    return skills.map((skill, n): Tile => ({ skill, stage, column: spots[n]![0], row: spots[n]![1] }))
  })

const wideLayout: Layout = {
  columns: across.reduce((sum, count) => sum + count, 0),
  rows: wide[0]!.length,
  spans: across,
  tiles: place(wide, before),
}
const narrowLayout: Layout = {
  columns: narrow[0]![0]!.length,
  rows: narrow[0]!.length,
  tiles: place(narrow, stages.map(() => 0)),
}

const skills = stages.flatMap((stage) => stage.skills)
const stops = skills.filter((skill) => skill.stop).map((skill) => skill.id)
const stageOf = (id: string) => stages.findIndex((stage) => stage.skills.some((skill) => skill.id === id))

/** A capiz window with every skill in it. One lamp travels behind it, from the first stage to the last. */
export function Shipping() {
  const track = useRef<HTMLDivElement>(null)
  const still = useReducedMotion() ?? false
  const layout = useMediaQuery('(min-width: 1024px)') ? wideLayout : narrowLayout
  const [current, setCurrent] = useState(stops[0]!)
  const lastStop = useRef(0)

  // Scrolling moves the lamp from stop to stop. A picked skill stays lit until the next stop.
  const { scrollYProgress } = useScroll({ target: track, offset: ['start start', 'end end'] })
  useMotionValueEvent(scrollYProgress, 'change', (value) => {
    if (still) return
    const stop = Math.min(stops.length - 1, Math.floor(value * stops.length))
    if (stop === lastStop.current) return
    lastStop.current = stop
    setCurrent(stops[stop]!)
  })

  const goToStage = (stage: number) => {
    const stop = stops.findIndex((id) => stageOf(id) === stage)
    const element = track.current
    if (still || !element) {
      setCurrent(stops[stop]!)
      return
    }
    // Already there, on a picked skill: the page does not move, so set it here.
    if (stageOf(current) === stage) setCurrent(stops[stop]!)
    const top = element.getBoundingClientRect().top + window.scrollY
    const distance = element.offsetHeight - window.innerHeight
    window.scrollTo({ top: top + (distance * (stop + 0.5)) / stops.length, behavior: 'smooth' })
  }

  const tile = layout.tiles.find(({ skill }) => skill.id === current)!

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
          Everything I use to take a feature from a note to a running server. Pick one to see what I use it for, and
          where.
        </p>
      </motion.div>

      <div ref={track} className={still ? 'pt-14' : 'relative h-[420svh]'}>
        <div className={still ? '' : 'sticky top-0 flex h-svh items-center overflow-hidden pt-14'}>
          <div className="shell [--pane:min(calc((100vw-2.5rem)/4),6.5rem,calc((100svh-20rem)/6))] lg:[--pane:min(calc((100vw-2.5rem)/12),6.25rem,calc((100svh-17.5rem)/5))]">
            <div className="mx-auto" style={{ width: `calc(var(--pane) * ${layout.columns})` }}>
              <StageLabels spans={layout.spans} active={tile.stage} onPick={goToStage} />
              <Window key={layout.columns} layout={layout} current={tile} onPick={setCurrent} />
            </div>
            <div className="mx-auto sm:w-[calc(var(--pane)*4)] lg:w-[calc(var(--pane)*12)]">
              <Detail skill={tile.skill} />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

interface StageLabelsProps {
  spans?: number[]
  active: number
  onPick: (stage: number) => void
}

function StageLabels({ spans, active, onPick }: StageLabelsProps) {
  return (
    <ol
      className="mb-2 grid text-[0.9375rem] font-medium lg:mb-3 lg:text-lg"
      style={{ gridTemplateColumns: (spans ?? stages.map(() => 1)).map((span) => `${span}fr`).join(' ') }}
    >
      {stages.map(({ name }, index) => (
        <li key={name} className="px-[calc(var(--pane)*0.025)]">
          <button
            type="button"
            onClick={() => onPick(index)}
            aria-current={index === active ? 'step' : undefined}
            className={`block w-full pt-1 text-left transition-colors duration-300 ${
              index === active ? 'text-ink' : 'text-ink-3 hover:text-ink'
            }`}
          >
            {name}
            <span aria-hidden="true" className="mt-1.5 block h-0.5 overflow-hidden rounded-full bg-line">
              <span
                className="block size-full origin-left bg-lit transition-transform duration-500 ease-out"
                style={{ transform: `scaleX(${index <= active ? 1 : 0})` }}
              />
            </span>
          </button>
        </li>
      ))}
    </ol>
  )
}

interface WindowProps {
  layout: Layout
  current: Tile
  onPick: (id: string) => void
}

function Window({ layout: { columns, rows, spans, tiles }, current, onPick }: WindowProps) {
  const still = useReducedMotion() ?? false
  const x = (current.column + 0.5) / columns
  const y = (current.row + 0.5) / rows
  const lampX = useSpring(x, follow)
  const lampY = useSpring(y, follow)
  const glow = useMotionValue(0.95)

  useEffect(() => {
    if (still) {
      lampX.jump(x)
      lampY.jump(y)
    } else {
      lampX.set(x)
      lampY.set(y)
    }
  }, [x, y, still, lampX, lampY])

  // Side by side, all stages show. Otherwise only the current one is in the window.
  const shown = spans ? tiles : tiles.filter((tile) => tile.stage === current.stage)

  return (
    <div className="relative bg-[#0c0b0d]" style={{ aspectRatio: `${columns} / ${rows}` }}>
      <Capiz
        columns={columns}
        lightX={lampX}
        lightY={lampY}
        glow={glow}
        spread={spans ? 0.17 : 0.42}
        warmth={0.85}
        seed={21}
        className="absolute inset-0 size-full"
      />
      <ul
        className="absolute inset-0 grid"
        style={{ gridTemplateColumns: `repeat(${columns}, 1fr)`, gridTemplateRows: `repeat(${rows}, 1fr)` }}
      >
        {shown.map(({ skill, stage, column, row }, index) => {
          const lit = skill.id === current.skill.id
          const state = lit ? 'lit' : stage === current.stage ? 'near' : stage < current.stage ? 'passed' : 'ahead'
          return (
            <motion.li
              key={skill.id}
              className="@container p-[2.5%]"
              style={{ gridColumn: column + 1, gridRow: row + 1 }}
              initial={spans ? false : { opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ ...settle, delay: spans ? 0 : index * 0.012 }}
            >
              <button
                type="button"
                onClick={() => onPick(skill.id)}
                aria-label={skill.name}
                aria-pressed={lit}
                className={`flex size-full flex-col items-center justify-center gap-[7cqw] transition-colors duration-300 ${paneStyle[state]}`}
              >
                <ToolIcon id={skill.id} className="size-[36cqw] shrink-0" />
                <span className="hidden px-0.5 text-center text-[0.6875rem] leading-[1.1] font-medium @min-[4.75rem]:block @min-[5.75rem]:text-xs @min-[5.75rem]:leading-[1.1]">
                  {skill.name}
                </span>
              </button>
            </motion.li>
          )
        })}
      </ul>
    </div>
  )
}

/* The window keeps its own colours in both themes, like the other capiz pieces. */
const paneStyle = {
  lit: 'bg-[#ffe0b5] text-[#1d1508] shadow-[0_0_3rem_rgb(255_224_181/0.45)]',
  near: 'bg-[#4a3b28]/90 text-[#ffe0b5] hover:bg-[#66533a]',
  passed: 'bg-[#282118]/90 text-[#c9b08c] hover:bg-[#4a3b28]',
  ahead: 'bg-[#1b1b1f]/90 text-[#a8a8b0] hover:bg-[#2f2f36] hover:text-white',
}

function Detail({ skill }: { skill: Skill }) {
  return (
    <div className="relative mt-5 min-h-[10.5rem] lg:mt-6 lg:min-h-[6.5rem]">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.div
          key={skill.id}
          className="grid w-full gap-x-10 gap-y-2 lg:grid-cols-[5fr_7fr]"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -16, transition: { duration: 0.14 } }}
          transition={settle}
        >
          <h3 className="text-[1.875rem] leading-tight tracking-[-0.03em] lg:text-[2.75rem] lg:leading-none">{skill.name}</h3>
          <div>
            <p className="max-w-[36rem] text-ink-2">{skill.use}</p>
            {skill.proof && (
              <a
                href={skill.proof.href}
                {...(skill.proof.href.startsWith('#') ? {} : { target: '_blank', rel: 'noreferrer' })}
                className="group mt-2 inline-flex items-center gap-1.5 py-1 font-medium text-lit underline-offset-4 hover:underline"
              >
                {skill.proof.label}
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </a>
            )}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
