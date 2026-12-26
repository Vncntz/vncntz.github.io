import { Check, Undo2 } from 'lucide-react'
import { motion } from 'motion/react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { payment } from '../../data/offers'
import { slug } from '../../lib/company'
import { settle } from '../../lib/motion'
import { DemoFrame, type DemoProps } from './DemoFrame'

type Phase = 'clean' | 'checking' | 'found' | 'fixed'

const steps = ['Claude builds', 'Codex checks', 'You approve']
/** Which step has the work in each phase. A finding goes back to the start. */
const holder: Record<Phase, number> = { clean: 2, checking: 1, found: 0, fixed: 2 }

/** Break a line of code, and the check finds it and sends it back. */
export function CheckDemo({ company, live }: DemoProps) {
  const [phase, setPhase] = useState<Phase>('clean')
  const [line, setLine] = useState<number | null>(null)
  const [scan, setScan] = useState(0)
  const timers = useRef<number[]>([])
  const played = useRef(false)

  const stop = () => {
    timers.current.forEach(clearTimeout)
    timers.current = []
  }
  useEffect(() => stop, [])

  const breakLine = useCallback((index: number) => {
    stop()
    const after = (delay: number, run: () => void) => timers.current.push(window.setTimeout(run, delay))
    setLine(index)
    setPhase('checking')
    setScan(0)
    for (let i = 1; i <= index; i++) after(500 + i * 260, () => setScan(i))
    const found = 900 + index * 260
    after(found, () => setPhase('found'))
    after(found + 2600, () => setPhase('fixed'))
  }, [])

  useEffect(() => {
    if (!live || played.current) return
    const timer = window.setTimeout(() => {
      // The visitor may have started already.
      if (!played.current) breakLine(3)
      played.current = true
    }, 1000)
    return () => clearTimeout(timer)
  }, [live, breakLine])

  const finding = line === null ? undefined : payment[line]!.broken?.finding
  const hint = {
    clean: 'Tap a line to break it. The check will find it.',
    checking: 'Codex is reading every line.',
    found: `${finding} Sent back to Claude.`,
    fixed: 'Fixed and checked again. Break another line.',
  }[phase]

  return (
    <DemoFrame title={`${slug(company)}/Payment.java`} hint={hint}>
      <div className="flex h-full flex-col">
        <ol className="grid shrink-0 grid-cols-3 gap-1.5 px-3 pt-3 text-[0.8125rem] font-medium">
          {steps.map((step, index) => {
            const on = holder[phase] === index
            return (
              <li key={step} aria-current={on ? 'step' : undefined} className="relative rounded-full py-1.5 text-center">
                {on && (
                  <motion.span layoutId="holder" transition={settle} className="absolute inset-0 rounded-full bg-lit" />
                )}
                <span className={`relative flex items-center justify-center gap-1.5 transition-colors duration-300 ${on ? 'text-bg' : 'text-ink-3'}`}>
                  {on && phase === 'found' && <Undo2 className="size-3.5 max-sm:hidden" aria-hidden="true" />}
                  {on && phase === 'fixed' && <Check className="size-3.5 max-sm:hidden" aria-hidden="true" />}
                  {step}
                </span>
              </li>
            )
          })}
        </ol>

        <ul className="relative mt-2.5 grid flex-1 auto-rows-fr pb-2 font-mono text-[clamp(0.75rem,3.3vw,0.9375rem)] lg:text-[0.9375rem]">
          {phase === 'checking' && (
            <motion.li
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 bg-gradient-to-b from-transparent to-lit/25 shadow-[0_1px_0_var(--lit)]"
              style={{ height: `calc((100% - 0.5rem) / ${payment.length})` }}
              initial={{ y: '-100%' }}
              animate={{ y: `${scan * 100}%` }}
              transition={{ duration: 0.24, ease: 'linear' }}
            />
          )}
          {payment.map(({ text, broken }, index) => {
            const hurt = index === line && (phase === 'checking' || phase === 'found')
            const healed = index === line && phase === 'fixed'
            const shown = hurt ? broken!.text : text
            const indent = shown.length - shown.trimStart().length
            const look = `flex w-full items-center justify-between gap-3 px-4 text-left whitespace-pre transition-colors duration-300 ${
              healed ? 'bg-lit-soft text-ink' : hurt && phase === 'found' ? 'bg-lit/20 text-ink' : 'text-ink-2'
            }`
            return (
              <li key={text} className="flex">
                {broken ? (
                  <button
                    type="button"
                    onClick={() => {
                      played.current = true
                      breakLine(index)
                    }}
                    aria-label={`Break this line: ${text.trim()}`}
                    className={`${look} hover:bg-ink/8 hover:text-ink`}
                  >
                    <motion.span
                      key={shown}
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={settle}
                      
                    >
                      {shown.slice(0, indent)}
                      <span className={hurt && phase === 'found' ? 'underline decoration-lit decoration-wavy underline-offset-4' : ''}>
                        {shown.slice(indent)}
                      </span>
                    </motion.span>
                    {healed && <Check className="size-4 shrink-0 text-lit" aria-hidden="true" />}
                  </button>
                ) : (
                  <span className={look}>{text}</span>
                )}
              </li>
            )
          })}
        </ul>
      </div>
    </DemoFrame>
  )
}
