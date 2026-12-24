import { Hammer, ScrollText, SearchCheck, SquarePen, type LucideIcon } from 'lucide-react'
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
  type MotionValue,
} from 'motion/react'
import { useRef, useState } from 'react'
import { example, stages } from '../data/workflow'
import { follow, settle } from '../lib/motion'
import { Collapse } from './Collapse'
import { WorkflowPanel } from './WorkflowPanel'

const icons: Record<string, LucideIcon> = {
  govern: ScrollText,
  plan: SquarePen,
  build: Hammer,
  audit: SearchCheck,
}

/*
 * The pinned section is split evenly between the stages. Each one holds still for the
 * middle share of its part, and between two holds the stack moves with the scrollbar.
 */
const last = stages.length - 1
const share = 0.58
const holds = stages.flatMap((_, i) => [
  i === 0 ? 0 : (i + (1 - share) / 2) / stages.length,
  i === last ? 1 : (i + (1 + share) / 2) / stages.length,
])
const stops = stages.flatMap((_, i) => [i, i])
const middle = (stage: number) => (stage + 0.5) / stages.length

export function Workflow() {
  const track = useRef<HTMLDivElement>(null)
  const still = useReducedMotion() ?? false
  const [stage, setStage] = useState(0)

  const { scrollYProgress } = useScroll({ target: track, offset: ['start start', 'end end'] })
  const scrolled = useTransform(scrollYProgress, holds, stops, { ease: easeInOut })
  const smooth = useSpring(scrolled, follow)
  const picked = useMotionValue(0)
  const position = still ? picked : smooth

  useMotionValueEvent(position, 'change', (value) => setStage(Math.max(0, Math.min(last, Math.round(value)))))

  const goTo = (index: number) => {
    if (still) {
      picked.set(index)
      return
    }
    const element = track.current
    if (!element) return
    const top = element.getBoundingClientRect().top + window.scrollY
    const distance = element.offsetHeight - window.innerHeight
    window.scrollTo({ top: top + distance * middle(index), behavior: 'smooth' })
  }

  return (
    <section id="workflow" className="scroll-mt-4 bg-surface pt-24 sm:pt-36">
      <motion.div
        className="shell grid items-end gap-x-16 gap-y-7 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]"
        initial={{ opacity: 0, y: 44 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '0px 0px -12% 0px' }}
        transition={settle}
      >
        <h2 className="title-section max-w-[14ch]">AI-driven software engineering</h2>
        <p className="lede max-w-[41rem] text-ink-2 lg:pb-1.5">
          I write the plan and Codex refines it. Claude builds it, then Antigravity and Codex audit the result. The agent
          that wrote the code never signs it off.
        </p>
      </motion.div>

      <div ref={track} className={still ? 'py-20' : 'relative h-[460svh]'}>
        <div className={still ? 'shell' : 'sticky top-0 flex h-svh items-center overflow-hidden pt-14'}>
          <div className="shell grid items-center gap-x-16 gap-y-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
            <StageRail stage={stage} position={position} onPick={goTo} />
            <StageTabs stage={stage} onPick={goTo} />

            <div className="relative h-[min(27rem,50svh)] [perspective:1400px] max-lg:mt-7 [@media(max-height:700px)]:h-[60svh] lg:h-[min(31rem,66svh)]">
              {stages.map((item, index) => (
                <WorkflowPanel key={item.id} stage={item} index={index} position={position} active={stage === index} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

interface PickerProps {
  stage: number
  onPick: (index: number) => void
}

/** Wide screens: every stage listed, with the current one open. */
function StageRail({ stage, position, onPick }: PickerProps & { position: MotionValue<number> }) {
  return (
    <div className="max-lg:hidden">
      <p className="mb-8 max-w-[24rem] text-ink-2">{example}</p>
      <ol>
        {stages.map((item, index) => {
          const Icon = icons[item.id]!
          const active = index === stage
          return (
            <li key={item.id} className="relative">
              {index < last && <Connector position={position} index={index} />}
              <button
                type="button"
                onClick={() => onPick(index)}
                aria-current={active ? 'step' : undefined}
                className="group flex w-full items-start gap-5 rounded-2xl py-2.5 text-left"
              >
                <span
                  className={`relative grid size-12 shrink-0 place-items-center rounded-full bg-surface shadow-[inset_0_0_0_1px_var(--line-strong)] transition-colors duration-300 ${
                    active ? '!bg-lit text-bg' : index < stage ? 'text-lit' : 'text-ink-3 group-hover:text-ink'
                  }`}
                >
                  <Icon className="size-5" strokeWidth={1.75} />
                </span>
                <span className="min-w-0 pt-0.5">
                  <span
                    className={`block font-display text-[1.75rem] leading-tight font-semibold tracking-[-0.03em] transition-colors duration-300 ${
                      active ? 'text-ink' : 'text-ink-3 group-hover:text-ink'
                    }`}
                  >
                    {item.title}
                  </span>
                  <Collapse as="span" open={active}>
                    <span className="block pt-1 pb-2">
                      <span className="block font-medium text-lit">{item.tool}</span>
                      {item.models && <span className="block text-[0.9375rem] text-ink-3">{item.models}</span>}
                      <span className="mt-1.5 block max-w-[27rem] text-pretty text-ink-2">{item.body}</span>
                    </span>
                  </Collapse>
                </span>
              </button>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

/** The line to the next stage, which fills as the stack moves there. */
function Connector({ position, index }: { position: MotionValue<number>; index: number }) {
  const scaleY = useTransform(position, [index, index + 1], [0, 1])
  return (
    <span aria-hidden="true" className="absolute top-[3.625rem] -bottom-2.5 left-[1.4375rem] w-0.5 bg-line">
      <motion.span className="block size-full origin-top bg-lit" style={{ scaleY }} />
    </span>
  )
}

/** Phones and tablets: a row of stages, with the text of the current one below. */
function StageTabs({ stage, onPick }: PickerProps) {
  const item = stages[stage]!

  return (
    <div className="lg:hidden">
      <ol className="flex items-center">
        {stages.map(({ id, title }, index) => {
          const Icon = icons[id]!
          return (
            <li key={id} className={`flex items-center ${index > 0 ? 'flex-1' : ''}`}>
              {index > 0 && (
                <span className="mx-1.5 h-0.5 flex-1 overflow-hidden rounded-full bg-line">
                  <span
                    className="block size-full origin-left bg-lit transition-transform duration-300"
                    style={{ transform: `scaleX(${index <= stage ? 1 : 0})` }}
                  />
                </span>
              )}
              <button
                type="button"
                onClick={() => onPick(index)}
                aria-label={title}
                aria-current={index === stage ? 'step' : undefined}
                className={`grid size-11 place-items-center rounded-full shadow-[inset_0_0_0_1px_var(--line-strong)] transition-colors duration-300 ${
                  index === stage ? 'bg-lit text-bg' : index < stage ? 'text-lit' : 'text-ink-3'
                }`}
              >
                <Icon className="size-5" strokeWidth={1.75} />
              </button>
            </li>
          )
        })}
      </ol>

      <div className="relative mt-5 min-h-[12.5rem] sm:min-h-[10rem] [@media(max-height:700px)]:min-h-[4.25rem]">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -18 }}
            transition={settle}
          >
            <h3 className="text-[1.75rem] leading-tight tracking-[-0.03em]">{item.title}</h3>
            <p className="mt-0.5 font-medium text-lit">{item.tool}</p>
            {item.models && (
              <p className="text-[0.9375rem] text-ink-3 [@media(max-height:700px)]:hidden">{item.models}</p>
            )}
            <p className="mt-2 max-w-[36rem] text-base leading-normal text-ink-2 [@media(max-height:700px)]:hidden">
              {item.body}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}
