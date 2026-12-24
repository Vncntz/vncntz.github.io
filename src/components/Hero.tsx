import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react'
import { useRef, useState, type PointerEvent } from 'react'
import { profile } from '../data/profile'
import { follow, settle, snappy } from '../lib/motion'
import { useMediaQuery } from '../lib/useMediaQuery'
import { GitHubIcon, LinkedInIcon } from './BrandIcons'
import { EngineerCard, newCard, type CardState } from './EngineerCard'

export function Hero() {
  const section = useRef<HTMLElement>(null)
  const still = useReducedMotion() ?? false
  const narrow = useMediaQuery('(max-width: 639px)')
  const [card, setCard] = useState<CardState>(newCard)

  // 0 when the page opens, 1 when the pinned hero lets go.
  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end end'] })
  const progress = useSpring(scrollYProgress, follow)

  const textY = useTransform(progress, [0, 0.45], [0, -150])
  const textScale = useTransform(progress, [0, 0.45], [1, 0.84])
  const textOpacity = useTransform(progress, [0.03, 0.22], [1, 0])
  const textVisibility = useTransform(progress, (p) => (p > 0.23 ? 'hidden' : 'visible'))

  const cardStart = narrow ? 41 : 34
  const cardY = useTransform(progress, (p) => `${cardStart * (1 - Math.min(1, p / 0.58))}vh`)
  const cardScale = useTransform(progress, [0, 0.58], [1.06, 1])
  const cardTilt = useTransform(progress, [0, 0.58], [56, 0])
  const cardTurn = useTransform(progress, [0, 0.58], [-7, 0])

  const captionOpacity = useTransform(progress, [0.52, 0.7], [0, 1])
  const captionY = useTransform(progress, [0.52, 0.7], [48, 0])
  const captionVisibility = useTransform(progress, (p) => (p < 0.52 ? 'hidden' : 'visible'))

  const pointerX = useSpring(useMotionValue(0), follow)
  const pointerY = useSpring(useMotionValue(0), follow)
  const rotateX = useTransform([cardTilt, pointerY], ([tilt, y]: number[]) => (still ? 0 : tilt!) - y! * 9)
  const rotateY = useTransform(pointerX, (x) => x * 13)

  const lightX = useTransform([progress, pointerX], ([p, x]: number[]) => (still ? 0.7 : 0.25 + p! * 0.5) + x! * 0.9)
  const lightY = useTransform([progress, pointerY], ([p, y]: number[]) => (still ? 0.35 : 0.2 + p! * 0.25) + y! * 0.8)
  const glow = useTransform(progress, [0, 0.5], [0.85, 1])

  const onPointerMove = (event: PointerEvent) => {
    if (still || event.pointerType !== 'mouse') return
    pointerX.set(event.clientX / window.innerWidth - 0.5)
    pointerY.set(event.clientY / window.innerHeight - 0.5)
  }

  return (
    <section
      ref={section}
      id="top"
      aria-label="Introduction"
      onPointerMove={onPointerMove}
      className={still ? 'relative' : 'relative h-[230svh]'}
    >
      <div className={still ? 'py-32' : 'sticky top-0 h-svh overflow-hidden'}>
        <motion.div
          className={`shell z-10 text-center ${still ? 'relative mb-20' : 'absolute inset-x-0 top-[clamp(5.75rem,14.5svh,10.5rem)] origin-top'}`}
          style={still ? undefined : { y: textY, scale: textScale, opacity: textOpacity, visibility: textVisibility }}
        >
          <motion.div initial={{ opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0 }} transition={{ ...settle, delay: 0.05 }}>
            <h1 className="title-hero">{profile.name}</h1>
            <p className="lede mx-auto mt-6 max-w-[36rem] text-ink">{profile.headline}</p>
            <p className="mx-auto mt-4 max-w-[35rem] text-ink-2 max-sm:text-base [@media(max-height:760px)]:hidden">
              {profile.intro}
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-2.5">
              <a href="#experience" className="button button-solid">
                View Experience
              </a>
              <a href="#projects" className="button button-quiet">
                Explore Projects
              </a>
              <span className="flex gap-2.5 max-sm:w-full max-sm:justify-center">
                <a href={profile.github} className="button button-quiet button-round" aria-label="GitHub profile">
                  <GitHubIcon className="size-5" />
                </a>
                <a href={profile.linkedin} className="button button-quiet button-round" aria-label="LinkedIn profile">
                  <LinkedInIcon className="size-5" />
                </a>
              </span>
            </div>
          </motion.div>
        </motion.div>

        <div className={still ? 'shell' : 'absolute inset-0 grid place-items-center pt-14'}>
          <div className="mx-auto w-[min(86vw,46rem,calc((100svh-21rem)*1.586))] min-w-[17rem]">
            <motion.div
              initial={still ? false : { opacity: 0, y: 140 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...settle, stiffness: 90, delay: 0.15 }}
            >
              <motion.div
                className="relative"
                style={
                  still
                    ? undefined
                    : { y: cardY, scale: cardScale, rotateX, rotateY, rotateZ: cardTurn, transformPerspective: 1300 }
                }
              >
                <div aria-hidden="true" className="card-halo" />
                <EngineerCard state={card} lightX={lightX} lightY={lightY} glow={glow} />
              </motion.div>
            </motion.div>

            <motion.div
              className="relative z-10 mt-9 text-center"
              style={still ? undefined : { opacity: captionOpacity, y: captionY, visibility: captionVisibility }}
            >
              <p className="lede">My day job is the backend behind cards like this one.</p>
              <CardControls state={card} onChange={setCard} />
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  )
}

function CardControls({ state, onChange }: { state: CardState; onChange: (next: CardState) => void }) {
  // A locked card refuses everything except being unlocked, as a real one would.
  const whenUnlocked = (change: Partial<CardState>, refusal: string) =>
    onChange(state.locked ? { ...state, message: refusal } : { ...state, ...change })

  const controls = [
    {
      label: state.locked ? 'Unlock' : 'Lock',
      on: state.locked,
      press: () =>
        onChange({ ...state, locked: !state.locked, message: state.locked ? 'Active' : 'Locked' }),
    },
    {
      label: state.pin ? 'Reset PIN' : 'Set PIN',
      on: state.pin,
      press: () => whenUnlocked({ pin: !state.pin, message: state.pin ? 'PIN cleared' : 'PIN set' }, 'Unlock the card first'),
    },
    {
      label: state.linked ? 'Unlink' : 'Link',
      on: state.linked,
      press: () =>
        whenUnlocked({ linked: !state.linked, message: state.linked ? 'Unlinked' : 'Linked' }, 'Unlock the card first'),
    },
    {
      label: state.held ? 'Release hold' : 'Pre-authorize',
      on: state.held,
      press: () =>
        whenUnlocked(
          { held: !state.held, message: state.held ? 'Hold released' : '₱500.00 on hold' },
          'Declined, card is locked',
        ),
    },
  ]

  return (
    <div role="group" aria-label="Try the card" className="mt-5 flex flex-wrap justify-center gap-2">
      {controls.map((control) => (
        <motion.button
          key={control.label}
          type="button"
          onClick={control.press}
          whileTap={{ scale: 0.94 }}
          transition={snappy}
          className={`button min-h-11 px-4 text-[0.9375rem] ${control.on ? 'button-solid' : 'button-quiet'}`}
        >
          {control.label}
        </motion.button>
      ))}
      <span className="sr-only" role="status">
        {state.message}
      </span>
    </div>
  )
}
