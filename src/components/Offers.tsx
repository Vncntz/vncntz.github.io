import { motion, useInView, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { audience, offers, sampleCompany } from '../data/offers'
import { settle } from '../lib/motion'
import { useMediaQuery } from '../lib/useMediaQuery'
import { OfferFilm } from './OfferFilm'
import { OfferPanel } from './OfferPanel'

/** Four offers, each with an example to play with. The visitor's company name goes into all of them. */
export function Offers() {
  const still = useReducedMotion() ?? false
  const sideBySide = useMediaQuery('(min-width: 1024px)')
  const [typed, setTyped] = useState('')
  const sample = useSample(still)
  const company = typed.trim() || sample.shown || sampleCompany

  // Side by side, all four start equal and the first one opens when they come into view.
  const row = useRef<HTMLUListElement>(null)
  const arrived = useInView(row, { once: true, amount: 0.4 })
  const [open, setOpen] = useState<number | null>(still ? 0 : null)
  useEffect(() => {
    if (!arrived) return
    const timer = window.setTimeout(() => setOpen((now) => now ?? 0), 350)
    return () => clearTimeout(timer)
  }, [arrived])

  return (
    <section id="offers" className="scroll-mt-4 bg-surface py-24 sm:py-36">
      <div className="shell">
        <motion.div
          className="grid items-end gap-x-16 gap-y-7 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]"
          initial={{ opacity: 0, y: 44 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '0px 0px -12% 0px' }}
          transition={settle}
        >
          <div ref={sample.ref}>
            <h2 className="title-section">What I can offer</h2>
            <input
              type="text"
              value={typed}
              onChange={(event) => setTyped(event.target.value)}
              placeholder={sample.shown}
              aria-label="Your company’s name"
              maxLength={28}
              autoComplete="organization"
              spellCheck={false}
              enterKeyHint="done"
              onKeyDown={(event) => event.key === 'Enter' && event.currentTarget.blur()}
              className="title-section mt-1 h-[1.35em] w-full border-b-2 border-line-strong bg-transparent font-display font-semibold text-lit caret-lit transition-colors outline-none placeholder:text-ink-3 placeholder:opacity-60 hover:border-ink-3 focus:border-lit"
              // A long name gets smaller letters, so it stays in one piece.
              style={typed.length > 15 ? { fontSize: `calc(clamp(2.6rem, 5.6vw, 4.75rem) * ${15 / typed.length})`, height: `${(1.35 * typed.length) / 15}em` } : undefined}
            />
          </div>
          <div className="max-w-[34rem]">
            <p className="lede text-ink-2">
              {audience} Type your company’s name, and the examples below become yours.
            </p>
            <p className="mt-2 text-[0.9375rem] text-ink-3">The name stays on this page.</p>
          </div>
        </motion.div>

        <ul
          ref={row}
          className="mt-12 flex flex-col gap-4 [--narrow:9.75rem] [--open:calc(var(--shell)-3*var(--narrow)-2.25rem)] [--shell:min(100vw-2.5rem,75rem)] sm:mt-16 lg:h-[36.5rem] lg:flex-row lg:gap-3"
        >
          {offers.map((offer, index) => (
            <OfferPanel
              key={offer.id}
              offer={offer}
              company={company}
              typed={typed.trim()}
              sideBySide={sideBySide}
              open={sideBySide && open !== null ? open === index : null}
              onOpen={() => setOpen(index)}
            />
          ))}
        </ul>

        <OfferFilm typed={typed.trim()} />
      </div>
    </section>
  )
}

/** Types the sample name once, when the field comes into view. */
function useSample(still: boolean) {
  const ref = useRef<HTMLDivElement>(null)
  const seen = useInView(ref, { once: true, amount: 0.9 })
  const [count, setCount] = useState(still ? sampleCompany.length : 0)

  useEffect(() => {
    if (!seen || count >= sampleCompany.length) return
    const timer = window.setTimeout(() => setCount(count + 1), count === 0 ? 450 : 75)
    return () => clearTimeout(timer)
  }, [seen, count])

  return { ref, shown: sampleCompany.slice(0, count) }
}
