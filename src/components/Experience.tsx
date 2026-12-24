import { BadgeCheck, Plus } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from 'motion/react'
import { useId, useRef, useState } from 'react'
import { credentials, roles, type Role } from '../data/experience'
import { follow, settle, snappy } from '../lib/motion'

export function Experience() {
  const list = useRef<HTMLOListElement>(null)
  const still = useReducedMotion() ?? false
  const { scrollYProgress } = useScroll({ target: list, offset: ['start 0.7', 'end 0.6'] })
  const filled = useSpring(scrollYProgress, follow)

  return (
    <section id="experience" className="scroll-mt-10 py-24 sm:py-36">
      <div className="shell">
        <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-10">
          <h2 className="title-section">Experience</h2>
          <ul className="flex flex-wrap gap-x-10 gap-y-5" aria-label="Certifications">
            {credentials.map((credential) => (
              <li key={credential.title} className="flex items-center gap-3">
                <BadgeCheck className="size-9 shrink-0" strokeWidth={1.4} aria-hidden="true" />
                <div className="leading-snug">
                  <div className="font-medium">{credential.title}</div>
                  <div className="text-[0.9375rem] text-ink-2">{credential.detail}</div>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <ol ref={list} className="relative mt-14 space-y-4 pl-7 sm:mt-20 sm:pl-12">
          <li aria-hidden="true" className="absolute inset-y-9 left-[5px] w-0.5 rounded-full bg-line sm:left-[9px]">
            <motion.div className="size-full origin-top rounded-full bg-lit" style={{ scaleY: still ? 1 : filled }} />
          </li>
          {roles.map((role) => (
            <RoleItem key={role.id} role={role} />
          ))}
        </ol>
      </div>
    </section>
  )
}

function RoleItem({ role }: { role: Role }) {
  const [open, setOpen] = useState(false)
  const panel = useId()

  return (
    <li id={role.id} className="relative scroll-mt-24">
      <motion.span
        aria-hidden="true"
        className="absolute top-9 -left-7 size-3 rounded-full ring-[6px] ring-bg sm:-left-12 sm:size-5"
        initial={{ backgroundColor: 'var(--ink-3)' }}
        whileInView={{ backgroundColor: 'var(--lit)' }}
        viewport={{ margin: '0px 0px -40% 0px' }}
        transition={{ duration: 0.4 }}
      />

      <motion.article
        className={`overflow-hidden rounded-[1.75rem] transition-colors ${
          role.current || open ? 'bg-raised shadow-[inset_0_0_0_1px_var(--line)]' : 'hover:bg-raised/60'
        }`}
        initial={{ opacity: 0, y: 44 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '0px 0px -12% 0px' }}
        transition={settle}
      >
        <h3>
          <button
            type="button"
            aria-expanded={open}
            aria-controls={panel}
            onClick={() => setOpen((value) => !value)}
            className="grid w-full grid-cols-[1fr_auto] items-start gap-x-5 rounded-[1.75rem] p-6 text-left font-sans font-normal -outline-offset-2 sm:p-8 lg:grid-cols-[11rem_1fr_auto]"
          >
            <span className="text-[0.9375rem] text-ink-2 max-lg:col-start-1 max-lg:mb-2 lg:pt-1.5">{role.dates}</span>
            <span className="max-lg:col-start-1">
              <span
                className={`block font-display leading-[1.1] font-semibold tracking-[-0.03em] text-balance ${
                  role.current ? 'text-[clamp(1.6rem,3.6vw,2.75rem)]' : 'text-[clamp(1.35rem,2.4vw,1.75rem)]'
                }`}
              >
                {role.title}
              </span>
              <span className="mt-2 block text-ink-2">
                <span className="font-medium text-ink">{role.company}</span>
                {role.context && <span>. {role.context}</span>}
              </span>
            </span>
            <motion.span
              aria-hidden="true"
              className="grid size-10 place-items-center rounded-full bg-ink/10 max-lg:col-start-2 max-lg:row-span-2 max-lg:row-start-1"
              initial={false}
              animate={{ rotate: open ? 45 : 0 }}
              transition={snappy}
            >
              <Plus className="size-5" />
            </motion.span>
            <span className="mt-4 max-w-[42rem] text-pretty text-ink-2 max-lg:col-span-2 lg:col-start-2">
              {role.summary}
            </span>
          </button>
        </h3>

        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              id={panel}
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={settle}
            >
              <div className="px-6 pb-8 sm:px-8 lg:pl-[calc(11rem+3.25rem)]">
                <motion.dl
                  className="grid gap-x-10 gap-y-7 border-t border-line pt-7 md:grid-cols-2"
                  initial="hidden"
                  animate="shown"
                  variants={{ shown: { transition: { staggerChildren: 0.05, delayChildren: 0.08 } } }}
                >
                  {role.details.map((detail) => (
                    <motion.div
                      key={detail.title}
                      variants={{ hidden: { opacity: 0, y: 14 }, shown: { opacity: 1, y: 0, transition: settle } }}
                    >
                      <dt className="font-medium">{detail.title}</dt>
                      <dd className="mt-1 text-pretty text-ink-2">{detail.text}</dd>
                    </motion.div>
                  ))}
                </motion.dl>
                <ul className="mt-8 flex flex-wrap gap-2" aria-label="Tech stack">
                  {role.stack.map((name) => (
                    <li key={name} className="pill">
                      {name}
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.article>
    </li>
  )
}
