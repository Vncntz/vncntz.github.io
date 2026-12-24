import { Check, CircleAlert, CircleCheck, CircleDashed } from 'lucide-react'
import { motion, useTransform, type MotionValue, type Variants } from 'motion/react'
import { useEffect, useState } from 'react'
import type { FileLine, Stage } from '../data/workflow'
import { settle, snappy } from '../lib/motion'

interface WorkflowPanelProps {
  stage: Stage
  index: number
  /** 0 to 3, moving with the scrollbar. */
  position: MotionValue<number>
  active: boolean
}

/** One sheet in the stack. It arrives from below, holds, then settles behind the next one. */
export function WorkflowPanel({ stage, index, position, active }: WorkflowPanelProps) {
  const offset = useTransform(position, (value) => value - index)
  const y = useTransform(offset, [-1, 0, 1, 2], ['180%', '0%', '-7.5%', '-13.5%'])
  const scale = useTransform(offset, [0, 1, 2], [1, 0.93, 0.87])
  const rotateX = useTransform(offset, [-1, 0], [-18, 0])
  const dim = useTransform(offset, [0, 1, 2], [0, 0.55, 0.78])
  const visibility = useTransform(offset, (value) => (value <= -0.98 || value > 2.98 ? 'hidden' : 'visible'))
  const [seen, setSeen] = useState(index === 0)
  const [passed, setPassed] = useState(!stage.audit)
  const Gate = passed ? CircleCheck : CircleDashed

  useEffect(() => {
    if (active) setSeen(true)
  }, [active])

  return (
    <motion.article
      aria-hidden={!active}
      className="absolute inset-0 flex origin-top flex-col overflow-hidden rounded-[1.375rem] bg-raised shadow-[inset_0_0_0_1px_var(--line-strong),var(--shadow)]"
      style={{ y, scale, rotateX, visibility, zIndex: index }}
    >
      <header className="flex h-11 shrink-0 items-center justify-between gap-4 border-b border-line px-4 text-[0.8125rem] sm:px-5">
        <span className="truncate font-mono text-ink-2">{stage.file}</span>
        <span className="shrink-0 text-ink-3">{stage.tool}</span>
      </header>

      <div className="min-h-0 flex-1 overflow-hidden px-4 py-3.5 sm:px-5 sm:py-4">
        {stage.lines && <FileLines lines={stage.lines} shown={seen} />}
        {stage.audit && <AuditReport audit={stage.audit} shown={active} onClosed={setPassed} />}
      </div>

      <footer className="flex shrink-0 items-center gap-2.5 border-t border-line px-4 py-3 text-[0.9375rem] leading-snug sm:px-5 [@media(max-height:700px)]:max-lg:text-[0.8125rem]">
        <Gate className={`size-5 shrink-0 ${passed ? 'text-lit' : 'text-ink-3'}`} strokeWidth={1.75} aria-hidden="true" />
        <span>
          <span className="sr-only">Gate: </span>
          {stage.gate}
        </span>
      </footer>

      {/* Sheets further back lose light and stay solid, so text never shows through. */}
      <motion.div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-surface" style={{ opacity: dim }} />
    </motion.article>
  )
}

const list: Variants = { shown: { transition: { staggerChildren: 0.028, delayChildren: 0.05 } } }
const row: Variants = {
  hidden: { opacity: 0, x: -10 },
  shown: { opacity: 1, x: 0, transition: settle },
}

const tones: Record<NonNullable<FileLine['tone']>, string> = {
  plain: 'text-ink',
  heading: 'font-semibold text-ink',
  dim: 'text-ink-3',
  added: 'bg-lit-soft text-ink',
}

function FileLines({ lines, shown }: { lines: FileLine[]; shown: boolean }) {
  return (
    <motion.div
      className="font-mono text-[clamp(0.6875rem,3.1vw,0.8125rem)] leading-[1.62] lg:text-[clamp(0.75rem,1.75svh,0.9375rem)]"
      variants={list}
      initial={false}
      animate={shown ? 'shown' : 'hidden'}
    >
      {lines.map((line, index) => (
        <motion.div
          key={index}
          variants={row}
          className={`-mx-4 flex justify-between gap-4 px-4 whitespace-pre sm:-mx-5 sm:px-5 ${tones[line.tone ?? 'plain']}`}
        >
          <span>
            {line.tone === 'added' && <span className="mr-2 text-lit">+</span>}
            {line.tone === 'dim' && <span className="mr-2 text-transparent">+</span>}
            {line.text || ' '}
          </span>
          {line.tag && <span className="text-lit">{line.tag}</span>}
        </motion.div>
      ))}
    </motion.div>
  )
}

/** The finding is raised, sent back, fixed and cleared while the visitor watches. */
function AuditReport({
  audit,
  shown,
  onClosed,
}: {
  audit: NonNullable<Stage['audit']>
  shown: boolean
  onClosed: (closed: boolean) => void
}) {
  const total = audit.steps.length
  const [step, setStep] = useState(0)
  const closed = step >= total

  useEffect(() => {
    if (!shown) {
      setStep(0)
      return
    }
    const timers = audit.steps.map((_, index) => setTimeout(() => setStep(index + 1), 1500 + index * 950))
    return () => timers.forEach(clearTimeout)
  }, [shown, audit.steps])

  useEffect(() => onClosed(closed), [closed, onClosed])

  return (
    <div className="flex h-full flex-col justify-between gap-3 text-[0.9375rem] leading-snug sm:text-base lg:text-[1.0625rem] [@media(max-height:700px)]:max-lg:text-[0.8125rem]">
      <motion.ul className="space-y-2.5 lg:space-y-4 lg:pt-1.5" variants={list} initial={false} animate={shown ? 'shown' : 'hidden'}>
        {audit.checks.map((check) => (
          <motion.li key={check.label} variants={row} className="flex items-center gap-2.5">
            <Check className="size-4 shrink-0 text-lit" strokeWidth={2.5} aria-hidden="true" />
            <span className="flex-1">{check.label}</span>
            <span className="text-ink-3">{check.by}</span>
          </motion.li>
        ))}
      </motion.ul>

      <div className="rounded-2xl bg-ink/6 p-3.5 sm:p-4">
        <div className="flex items-start gap-2.5">
          <CircleAlert className="mt-0.5 size-[1.125rem] shrink-0" strokeWidth={2} aria-hidden="true" />
          <p className="flex-1">{audit.finding}</p>
          <motion.span
            key={closed ? 'closed' : 'open'}
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={snappy}
            className={`rounded-full px-2.5 py-0.5 text-[0.8125rem] font-medium ${closed ? 'bg-lit text-bg' : 'bg-ink/12'}`}
          >
            {closed ? 'Closed' : 'Open'}
          </motion.span>
        </div>
        <ol className="mt-3 space-y-1.5 pl-7">
          {audit.steps.map((label, index) => {
            const done = index < step
            const Icon = done ? CircleCheck : CircleDashed
            return (
              <motion.li
                key={label}
                className="flex items-center gap-2"
                initial={false}
                animate={{ opacity: done ? 1 : 0.55 }}
                transition={{ duration: 0.3 }}
              >
                <Icon className={`size-4 shrink-0 ${done ? 'text-lit' : 'text-ink-3'}`} aria-hidden="true" />
                {label}
              </motion.li>
            )
          })}
        </ol>
      </div>
    </div>
  )
}
