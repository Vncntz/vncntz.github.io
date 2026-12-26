import { ArrowRight, Mail, Plus } from 'lucide-react'
import { motion, useInView } from 'motion/react'
import { useRef, type ComponentType } from 'react'
import type { Offer, OfferId } from '../data/offers'
import { profile } from '../data/profile'
import { settle } from '../lib/motion'
import { CheckDemo } from './offers/CheckDemo'
import type { DemoProps } from './offers/DemoFrame'
import { SystemsDemo } from './offers/SystemsDemo'
import { UpgradeDemo } from './offers/UpgradeDemo'
import { WebsiteDemo } from './offers/WebsiteDemo'

const demos: Record<OfferId, ComponentType<DemoProps>> = {
  systems: SystemsDemo,
  websites: WebsiteDemo,
  upgrades: UpgradeDemo,
  ai: CheckDemo,
}

interface OfferPanelProps {
  offer: Offer
  company: string
  /** What the visitor typed, or an empty string. Goes in the subject of the email. */
  typed: string
  /** Side by side, one panel is open and the others are narrow. Stacked, every panel is open. */
  sideBySide: boolean
  /** Null while all panels still have the same width. */
  open: boolean | null
  onOpen: () => void
}

export function OfferPanel({ offer, company, typed, sideBySide, open, onOpen }: OfferPanelProps) {
  const panel = useRef<HTMLLIElement>(null)
  const seen = useInView(panel, { amount: 0.55 })
  const Demo = demos[offer.id]
  const shown = !sideBySide || open === true
  const subject = encodeURIComponent(`${offer.title} for ${typed || 'my company'}`)

  return (
    <motion.li
      ref={panel}
      initial={false}
      animate={{ flexGrow: open === false ? 0 : 1 }}
      transition={settle}
      className="group relative min-w-0 overflow-hidden rounded-[1.75rem] bg-raised shadow-[inset_0_0_0_1px_var(--line)] lg:shrink-0 lg:basis-(--narrow)"
    >
      {/* Keeps its full width while the panel closes over it, so nothing inside moves. */}
      <div className="flex h-full flex-col p-3 sm:p-4 lg:w-(--open)">
        <div inert={!shown} className="h-[21.5rem] shrink-0">
          <Demo company={company} live={shown && seen} />
        </div>

        <div className="relative flex-1 px-1.5 pt-5 pb-2 sm:px-2">
          <h3 className="text-[1.75rem] leading-[1.1] tracking-[-0.03em]">
            {sideBySide ? (
              <button
                type="button"
                aria-expanded={shown}
                aria-label={offer.title}
                onClick={onOpen}
                className={`w-full text-left ${shown ? 'cursor-default' : ''}`}
              >
                {!shown && <span className="absolute -inset-x-4 -top-[22.5rem] -bottom-4 z-10" />}
                <motion.span className="block" initial={false} animate={{ opacity: shown ? 1 : 0 }} transition={{ duration: shown ? 0.35 : 0.12 }}>
                  {offer.title}
                </motion.span>
                <motion.span
                  aria-hidden="true"
                  className="absolute top-5 left-2 w-[calc(var(--narrow)-2.5rem)] text-[1.1875rem] leading-[1.15] tracking-[-0.02em] text-ink-2 transition-colors group-hover:text-ink"
                  initial={false}
                  animate={{ opacity: shown ? 0 : 1 }}
                  transition={{ duration: shown ? 0.12 : 0.35 }}
                >
                  {offer.title}
                </motion.span>
              </button>
            ) : (
              offer.title
            )}
          </h3>

          <motion.div inert={!shown} initial={false} animate={{ opacity: shown ? 1 : 0 }} transition={{ duration: shown ? 0.35 : 0.12 }}>
            <p className="mt-2 max-w-[36rem] text-ink-2">{offer.text}</p>
            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
              <a href={`mailto:${profile.email}?subject=${subject}`} className="button button-solid">
                <Mail className="size-[1.125rem]" aria-hidden="true" />
                Ask for a quote
              </a>
              <a
                href={offer.proof.href}
                className="group/proof inline-flex items-center gap-1.5 py-1 font-medium text-lit underline-offset-4 hover:underline"
              >
                {offer.proof.label}
                <ArrowRight className="size-4 transition-transform group-hover/proof:translate-x-0.5" aria-hidden="true" />
              </a>
            </div>
          </motion.div>
        </div>
      </div>

      {sideBySide && (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute bottom-6 left-6 grid size-10 place-items-center rounded-full bg-ink/9 text-ink-2 transition-[opacity,background-color,color] duration-300 group-hover:bg-lit group-hover:text-bg ${shown ? 'opacity-0' : ''}`}
        >
          <Plus className="size-5" />
        </span>
      )}

      {/* A closed panel is dimmed, and lights up under the pointer. */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 top-0 h-[19.75rem] bg-raised transition-opacity duration-400 ${shown || open === null ? 'opacity-0' : 'opacity-55 group-hover:opacity-15'}`}
      />
    </motion.li>
  )
}
