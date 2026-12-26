import { Menu, Monitor, Smartphone } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { palettes, type Palette } from '../../data/offers'
import { longestWord, monogram } from '../../lib/company'
import { settle, snappy } from '../../lib/motion'
import { DemoFrame, type DemoProps } from './DemoFrame'

interface Coat {
  key: number
  palette: Palette
  /** Where the new colour starts to spread from, in percent across. */
  from: number
}

/** A small website that takes the visitor's name, a colour and a screen size. */
export function WebsiteDemo({ company, live }: DemoProps) {
  const still = useReducedMotion() ?? false
  const [coats, setCoats] = useState<Coat[]>([{ key: 0, palette: palettes[0]!, from: 50 }])
  const current = coats[coats.length - 1]!
  const [phone, setPhone] = useState(false)
  const played = useRef(false)

  // Back to the laptop when another panel opens, so the narrow slice that shows is not empty.
  useEffect(() => {
    if (!live) setPhone(false)
  }, [live])

  const paint = (index: number) => {
    const palette = palettes[index]!
    if (palette === current.palette) return
    const next = { key: current.key + 1, palette, from: 8 + index * 9 }
    setCoats(still ? [next] : [...coats, next])
  }

  // Once, the site shrinks to a phone and grows back.
  useEffect(() => {
    if (!live || played.current || still) return
    const shrink = window.setTimeout(() => !played.current && setPhone(true), 900)
    const grow = window.setTimeout(() => {
      // The visitor may have picked a screen already.
      if (!played.current) setPhone(false)
      played.current = true
    }, 2100)
    return () => {
      clearTimeout(shrink)
      clearTimeout(grow)
    }
  }, [live, still])

  const sizes = [
    { label: 'Laptop', on: !phone, icon: Monitor, set: false },
    { label: 'Phone', on: phone, icon: Smartphone, set: true },
  ]

  return (
    <DemoFrame
      title={company}
      aside={
        <span className="flex shrink-0 items-center">
          <span role="group" aria-label="Colour" className="flex">
            {palettes.map((palette, index) => (
              <motion.button
                key={palette.name}
                type="button"
                aria-label={palette.name}
                aria-pressed={palette === current.palette}
                onClick={() => paint(index)}
                whileTap={{ scale: 0.85 }}
                transition={snappy}
                className="grid h-11 w-9 place-items-center"
              >
                <span
                  className={`size-5 rounded-full transition-shadow ${palette === current.palette ? 'shadow-[0_0_0_2px_var(--bg),0_0_0_4px_var(--ink)]' : 'shadow-[inset_0_0_0_1px_var(--line-strong)]'}`}
                  style={{ background: `linear-gradient(135deg, ${palette.background} 58%, ${palette.accent} 58%)` }}
                />
              </motion.button>
            ))}
          </span>
          <span role="group" aria-label="Screen size" className="ml-1.5 flex border-l border-line pl-1.5">
            {sizes.map(({ label, on, icon: Icon, set }) => (
              <button
                key={label}
                type="button"
                aria-label={label}
                aria-pressed={on}
                onClick={() => {
                  played.current = true
                  setPhone(set)
                }}
                className={`grid size-9 place-items-center rounded-full transition-colors ${on ? 'bg-ink/12 text-ink' : 'text-ink-3 hover:text-ink'}`}
              >
                <Icon className="size-4" aria-hidden="true" />
              </button>
            ))}
          </span>
        </span>
      }
      hint="Pick a colour, or see it on a phone."
    >
      <div className="absolute inset-0 grid justify-items-center">
        <motion.div
          className="relative h-full overflow-hidden"
          initial={false}
          animate={{ width: phone ? '38%' : '100%' }}
          transition={settle}
        >
          {coats.map((coat, index) => (
            <motion.div
              key={coat.key}
              aria-hidden={index < coats.length - 1}
              className="@container absolute inset-0"
              initial={index === 0 ? false : { clipPath: `circle(0% at ${coat.from}% 100%)` }}
              animate={{ clipPath: `circle(150% at ${coat.from}% 100%)` }}
              transition={{ duration: 0.75, ease: [0.3, 0, 0.2, 1] }}
              onAnimationComplete={() => setCoats((all) => all.filter(({ key }) => key >= coat.key))}
            >
              <Site company={company} palette={coat.palette} />
            </motion.div>
          ))}
        </motion.div>
      </div>
    </DemoFrame>
  )
}

/** Sizes are in cqw, so the page fits the screen it is on. */
function Site({ company, palette }: { company: string; palette: Palette }) {
  const letters = longestWord(company)
  return (
    <div className="relative size-full overflow-hidden" style={{ background: palette.background, color: palette.text }}>
      <span
        aria-hidden="true"
        className="absolute right-[-7cqw] bottom-[-17cqw] grid size-[46cqw] justify-items-center rounded-full pt-[4cqw] font-display text-[24cqw] leading-none font-bold @max-[26rem]:right-[-10cqw] @max-[26rem]:bottom-[-22cqw] @max-[26rem]:size-[64cqw] @max-[26rem]:pt-[7cqw] @max-[26rem]:text-[36cqw] @max-[20rem]:size-[88cqw] @max-[20rem]:pt-[10cqw] @max-[20rem]:text-[52cqw]"
        style={{ background: palette.accent, color: palette.background }}
      >
        {monogram(company)}
      </span>
      <div className="relative flex items-center justify-between gap-4 px-[5cqw] pt-3.5 text-[0.8125rem] font-medium">
        <span className="truncate">{company}</span>
        <span className="flex gap-4 @max-[26rem]:hidden">
          <span>Services</span>
          <span>About</span>
          <span>Contact</span>
        </span>
        <Menu className="size-4 shrink-0 @min-[26rem]:hidden" aria-hidden="true" />
      </div>
      <div className="relative px-[5cqw] pt-[min(5cqw,2rem)] @max-[20rem]:pt-[9cqw]">
        <p
          className="max-w-[62cqw] font-display leading-[0.95] font-bold tracking-[-0.045em] text-balance [--fit:84] [--most:min(10cqw,4rem)] @max-[20rem]:max-w-none @max-[20rem]:[--fit:150] @max-[20rem]:[--most:20cqw]"
          style={{ fontSize: `min(var(--most), calc(var(--fit) * 1cqw / ${letters}))` }}
        >
          {company}
        </p>
        <span
          className="mt-[min(3.5cqw,1.5rem)] inline-block rounded-full px-4 py-2 text-[0.8125rem] font-medium @max-[20rem]:mt-[7cqw]"
          style={{ background: palette.text, color: palette.background }}
        >
          Get in touch
        </span>
      </div>
    </div>
  )
}
