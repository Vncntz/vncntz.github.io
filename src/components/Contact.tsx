import { Check, Copy } from 'lucide-react'
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react'
import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { profile } from '../data/profile'
import { follow, settle, snappy } from '../lib/motion'
import { GitHubIcon, LinkedInIcon } from './BrandIcons'
import { Capiz } from './Capiz'

const columns = (width: number) => Math.max(6, Math.round(width / 84))

/** The closing call to action, above a capiz window that lights up as the page ends. */
export function Contact() {
  const section = useRef<HTMLElement>(null)
  const still = useReducedMotion() ?? false
  const { scrollYProgress } = useScroll({ target: section, offset: ['start 0.8', 'end end'] })
  const progress = useSpring(scrollYProgress, follow)

  const pointerX = useSpring(useMotionValue(0), follow)
  const lightX = useTransform([progress, pointerX], ([p, x]: number[]) => (still ? 0.5 : 0.22 + p! * 0.28) + x! * 0.7)
  const lightY = useTransform(progress, (p) => (still ? 0.72 : 1.35 - p * 0.63))
  const glow = useTransform(progress, (p) => (still ? 1 : 0.15 + p * 0.85))

  const onPointerMove = (event: PointerEvent) => {
    if (!still && event.pointerType === 'mouse') pointerX.set(event.clientX / window.innerWidth - 0.5)
  }

  return (
    <footer
      ref={section}
      id="contact"
      onPointerMove={onPointerMove}
      className="relative flex min-h-svh flex-col overflow-hidden bg-[#050506] text-[#f5f5f7] [--ink-2:#a8a8b0] [--ink-3:#9a9aa3] [--ink:#f5f5f7] [--bg:#050506] [--lit:#ffe0b5]"
    >
      <motion.div
        className="shell relative z-10 pt-32 text-center sm:pt-44"
        initial={{ opacity: 0, y: 44 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '0px 0px -12% 0px' }}
        transition={settle}
      >
        <h2 className="title-hero mx-auto max-w-[12ch]">Tell me what you’re building.</h2>
        <div className="mt-10 flex flex-wrap justify-center gap-2.5">
          <CopyEmail />
          <a href={profile.github} className="button button-quiet">
            <GitHubIcon className="size-5" />
            GitHub
          </a>
          <a href={profile.linkedin} className="button button-quiet">
            <LinkedInIcon className="size-5" />
            LinkedIn
          </a>
        </div>
      </motion.div>

      <div className="relative mt-16 min-h-[22rem] flex-1 [mask-image:linear-gradient(transparent,#000_34%)]">
        <Capiz
          columns={columns}
          lightX={lightX}
          lightY={lightY}
          glow={glow}
          spread={0.36}
          warmth={0.9}
          seed={12}
          className="absolute inset-0 size-full"
        />
      </div>

      {/* The space below keeps these links clear of the Ask button. */}
      <div className="relative z-10 bg-[#050506] pt-6 pb-22">
        <div className="shell flex flex-wrap justify-between gap-x-8 gap-y-1 text-[0.9375rem] text-ink-3">
          <span>
            © {new Date().getFullYear()} {profile.name}
          </span>
          <a href="#top" className="hover:text-ink">
            Back to top
          </a>
        </div>
      </div>
    </footer>
  )
}

function CopyEmail() {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 2200)
    return () => clearTimeout(timer)
  }, [copied])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopied(true)
    } catch {
      // Clipboard access was refused, so open the visitor's mail app instead.
      window.location.href = `mailto:${profile.email}`
    }
  }

  return (
    <motion.button
      type="button"
      onClick={copy}
      whileTap={{ scale: 0.96 }}
      transition={snappy}
      aria-label={`Copy email address ${profile.email}`}
      className="button button-solid relative overflow-hidden max-sm:w-full"
    >
      <span className={copied ? 'invisible' : 'inline-flex items-center gap-2.5'}>
        <Copy className="size-[1.125rem]" aria-hidden="true" />
        {profile.email}
      </span>
      <AnimatePresence>
        {copied && (
          <motion.span
            className="absolute inset-0 flex items-center justify-center gap-2"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '-100%' }}
            transition={snappy}
          >
            <Check className="size-5" aria-hidden="true" />
            Copied
          </motion.span>
        )}
      </AnimatePresence>
      <span className="sr-only" role="status">
        {copied ? 'Email address copied' : ''}
      </span>
    </motion.button>
  )
}
