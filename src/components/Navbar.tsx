import { Menu, X } from 'lucide-react'
import { motion, useMotionValueEvent, useScroll } from 'motion/react'
import { useEffect, useState } from 'react'
import { profile, sections } from '../data/profile'
import { snappy } from '../lib/motion'
import { useActiveSection } from '../lib/useActiveSection'
import { useMediaQuery } from '../lib/useMediaQuery'
import { Collapse } from './Collapse'
import { ThemeToggle } from './ThemeToggle'

const sectionIds = sections.map((section) => section.id)

export function Navbar() {
  const { scrollY } = useScroll()
  const [compact, setCompact] = useState(() => window.scrollY > 80)
  const [open, setOpen] = useState(false)
  // Narrower than this, the links no longer fit beside the name.
  const phone = useMediaQuery('(max-width: 895px)')
  const active = useActiveSection(sectionIds)

  useMotionValueEvent(scrollY, 'change', (y) => setCompact(y > 80))

  useEffect(() => {
    if (!open) return
    const close = (event: KeyboardEvent) => event.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [open])

  return (
    <header className="pointer-events-none fixed inset-x-0 top-3 z-40 flex justify-center px-4">
      <motion.nav
        aria-label="Main"
        className="glass pointer-events-auto rounded-[1.75rem]"
        initial={false}
        animate={{ paddingBlock: compact ? 2 : 7, paddingInline: compact ? 4 : 10 }}
        transition={snappy}
      >
        <div className="flex items-center">
          <Collapse axis="width" open={!compact || phone}>
            <a
              href="#top"
              onClick={() => setOpen(false)}
              className="block rounded-full px-3 py-2 font-display font-semibold tracking-[-0.02em] whitespace-nowrap"
            >
              {profile.shortName}
            </a>
          </Collapse>

          <ul className="flex max-[56rem]:hidden">
            {sections.map((section) => (
              <li key={section.id}>
                <a
                  href={`#${section.id}`}
                  aria-current={active === section.id ? 'true' : undefined}
                  className={`relative block rounded-full px-3.5 py-2 text-[0.9375rem] whitespace-nowrap transition-colors ${
                    active === section.id ? 'text-ink' : 'text-ink-2 hover:text-ink'
                  }`}
                >
                  {active === section.id && (
                    <motion.span
                      layoutId="nav-active"
                      transition={snappy}
                      className="absolute inset-0 rounded-full bg-ink/10"
                    />
                  )}
                  <span className="relative">{section.label}</span>
                </a>
              </li>
            ))}
          </ul>

          <span className="w-10 min-[56rem]:hidden" />
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-label={open ? 'Close menu' : 'Open menu'}
            className="grid size-10 place-items-center rounded-full min-[56rem]:hidden"
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>

        <Collapse open={open && phone} className="min-[56rem]:hidden">
          <ul>
            {sections.map((section) => (
              <li key={section.id}>
                <a
                  href={`#${section.id}`}
                  onClick={() => setOpen(false)}
                  className="block px-3 py-2.5 font-display text-xl font-semibold tracking-[-0.02em]"
                >
                  {section.label}
                </a>
              </li>
            ))}
          </ul>
        </Collapse>
      </motion.nav>
    </header>
  )
}
