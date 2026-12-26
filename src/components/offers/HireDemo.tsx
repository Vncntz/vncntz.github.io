import { Banknote, FileCheck, RotateCcw, UserRoundPlus } from 'lucide-react'
import { LayoutGroup, motion } from 'motion/react'
import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { applicants } from '../../data/offers'
import { settle, snappy } from '../../lib/motion'
import { DemoFrame, type DemoProps } from './DemoFrame'

const lanes = [
  { title: 'Recruitment', state: 'Applied', icon: UserRoundPlus },
  { title: 'Documents', state: 'Papers in', icon: FileCheck },
  { title: 'Payroll', state: 'Gets paid', icon: Banknote },
]
const last = lanes.length - 1

/** One tap carries a person through three systems. */
export function HireDemo({ company, live, picker }: DemoProps & { picker: ReactNode }) {
  const group = useId()
  const [places, setPlaces] = useState(() => applicants.map(() => 0))
  const timers = useRef<number[]>([])
  const played = useRef(false)

  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const hire = useCallback((person: number) => {
    const move = (lane: number) => setPlaces((now) => now.map((place, i) => (i === person ? lane : place)))
    move(1)
    timers.current.push(window.setTimeout(() => move(last), 850))
  }, [])

  useEffect(() => {
    if (!live || played.current) return
    const timer = window.setTimeout(() => {
      // The visitor may have started already.
      if (!played.current) hire(0)
      played.current = true
    }, 900)
    return () => clearTimeout(timer)
  }, [live, hire])

  const paid = places.filter((place) => place === last).length
  const done = paid === applicants.length

  const restart = () => {
    timers.current.forEach(clearTimeout)
    timers.current = []
    setPlaces(applicants.map(() => 0))
  }

  return (
    <DemoFrame
      title={`${company} staff`}
      aside={
        <span className="flex shrink-0 items-center gap-1">
          {done && (
            <button
              type="button"
              onClick={restart}
              aria-label="Start again"
              className="grid size-9 place-items-center rounded-full text-ink-2 hover:text-ink"
            >
              <RotateCcw className="size-4" aria-hidden="true" />
            </button>
          )}
          {picker}
        </span>
      }
      hint={done ? 'Three people hired, and each name was typed once.' : 'Tap a person to hire them.'}
    >
      <LayoutGroup id={group}>
        <div className="grid h-full grid-cols-3 divide-x divide-line">
          {lanes.map(({ title, state, icon: Icon }, lane) => (
            <section key={title} aria-label={title} className="flex min-w-0 flex-col px-2 pt-3 sm:px-3">
              <p className="flex items-center gap-2 px-1 text-[0.8125rem] font-medium text-ink-2 sm:text-[0.9375rem]">
                <Icon className="size-4 shrink-0 max-sm:hidden" strokeWidth={1.75} aria-hidden="true" />
                {title}
              </p>
              <ul className="mt-3 grid gap-2">
                {applicants.map(
                  (name, person) =>
                    places[person] === lane && (
                      <motion.li key={name} layoutId={name} transition={settle} className="relative z-10">
                        <motion.button
                          type="button"
                          disabled={lane > 0}
                          onClick={() => {
                            played.current = true
                            hire(person)
                          }}
                          whileTap={{ scale: 0.95 }}
                          transition={snappy}
                          aria-label={lane === 0 ? `Hire ${name}` : `${name}: ${state}`}
                          className={`flex w-full items-center gap-2.5 rounded-xl p-2 text-left sm:p-3 disabled:cursor-default ${
                            lane === last ? 'bg-lit text-bg' : 'bg-ink/10 text-ink enabled:hover:bg-ink/18'
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className={`grid size-9 shrink-0 place-items-center rounded-full font-display font-semibold max-sm:hidden ${
                              lane === last ? 'bg-bg/15' : 'bg-ink/12'
                            }`}
                          >
                            {name[0]}
                          </span>
                          <span className="min-w-0 leading-tight">
                            <span className="block font-medium">{name}</span>
                            <span className={`block text-[0.8125rem] whitespace-nowrap ${lane === last ? 'opacity-80' : 'text-ink-2'}`}>
                              {state}
                            </span>
                          </span>
                        </motion.button>
                      </motion.li>
                    ),
                )}
              </ul>
            </section>
          ))}
        </div>
      </LayoutGroup>
    </DemoFrame>
  )
}
