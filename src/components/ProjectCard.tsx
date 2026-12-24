import { Play } from 'lucide-react'
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react'
import { useEffect, useRef, useState, type Ref } from 'react'
import type { Project } from '../data/projects'
import { settle, snappy } from '../lib/motion'
import { useMediaQuery } from '../lib/useMediaQuery'
import { ProjectLinks } from './ProjectLinks'
import { ProjectMedia } from './ProjectMedia'

interface ProjectCardProps {
  project: Project
  wide: boolean
  /** True once a filter was used. Cards then stay fully lit instead of revealing on scroll. */
  settled: boolean
  onOpen: () => void
  /** Passed by AnimatePresence, which measures a card before it leaves. */
  ref?: Ref<HTMLLIElement>
}

export function ProjectCard({ project, wide, settled, onOpen, ref }: ProjectCardProps) {
  const poster = useRef<HTMLDivElement>(null)
  const still = useReducedMotion() ?? false
  const canHover = useMediaQuery('(hover: hover)')
  const centred = useInView(poster, { amount: 0.75 })
  const [hovered, setHovered] = useState(false)

  // Phones have no hover, so there the card in view plays instead.
  const active = !still && (canHover ? hovered : centred)

  const { scrollYProgress } = useScroll({ target: poster, offset: ['start end', 'start 0.45'] })
  // Follows the scrollbar in, and never back out.
  const reveal = useMotionValue(settled ? 1 : 0)
  useMotionValueEvent(scrollYProgress, 'change', (value) => reveal.set(Math.max(reveal.get(), value)))
  useEffect(() => {
    if (settled) animate(reveal, 1, settle)
  }, [settled, reveal])

  const scale = useTransform(reveal, [0, 1], [0.9, 1])
  const opacity = useTransform(reveal, [0, 0.7], [0.2, 1])
  const mediaScale = useTransform(reveal, [0, 1], [1.18, 1])

  return (
    <motion.li
      ref={ref}
      id={project.id}
      layout
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.94 }}
      transition={settle}
      className={`scroll-mt-24 ${wide ? 'md:col-span-2' : ''}`}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
    >
      <motion.div ref={poster} style={still ? undefined : { scale, opacity }}>
        <motion.button
          type="button"
          onClick={onOpen}
          onFocus={(event) => event.currentTarget.matches(':focus-visible') && setHovered(true)}
          onBlur={() => setHovered(false)}
          whileTap={{ scale: 0.985 }}
          transition={snappy}
          aria-label={`${project.title}: ${project.videoUrl ? 'play the promo reel' : 'open the preview'}`}
          className={`relative block w-full overflow-hidden rounded-[1.75rem] bg-raised ${wide ? 'aspect-[4/3] sm:aspect-[2.1/1]' : 'aspect-[4/3]'}`}
        >
          <motion.span className="absolute inset-0 block" style={still ? undefined : { scale: mediaScale }}>
            <ProjectMedia project={project} active={active} />
          </motion.span>
          <PromoBadge hasVideo={Boolean(project.videoUrl)} active={active} />
        </motion.button>
      </motion.div>

      <div className={`mt-6 grid gap-x-12 gap-y-4 ${wide ? 'md:grid-cols-[1fr_auto] md:items-end' : ''}`}>
        <div>
          <h3 className="text-[clamp(1.5rem,2.6vw,2rem)] leading-tight tracking-[-0.03em]">{project.title}</h3>
          {project.status && (
            <p className="mt-1.5 flex items-center gap-2 text-[0.9375rem] font-medium text-lit">
              <span aria-hidden="true" className="size-2 rounded-full bg-lit" />
              {project.status}
            </p>
          )}
          <p className="mt-2 max-w-[36rem] text-ink-2">{project.tagline}</p>
        </div>
        {(project.techStack.length > 0 || project.githubUrl || project.liveUrl) && (
          <div className="flex flex-wrap items-center gap-2">
            {project.techStack.map((name) => (
              <span key={name} className="pill">
                {name}
              </span>
            ))}
            <ProjectLinks project={project} />
          </div>
        )}
      </div>
    </motion.li>
  )
}

/** Glass badge on the poster. The ring sweeps round while the preview is running. */
function PromoBadge({ hasVideo, active }: { hasVideo: boolean; active: boolean }) {
  return (
    <span className="glass absolute bottom-4 left-4 flex items-center gap-2.5 rounded-full py-1.5 pr-4 pl-1.5 text-[0.9375rem] font-medium text-white [--glass:rgb(20_20_24/0.68)] [--glass-edge:rgb(255_255_255/0.14)] [--glass-top:rgb(255_255_255/0.24)] sm:bottom-5 sm:left-5">
      <span className="relative grid size-8 place-items-center">
        <svg viewBox="0 0 32 32" className="absolute inset-0 -rotate-90" aria-hidden="true">
          <circle cx="16" cy="16" r="14.5" fill="none" stroke="#fff" strokeOpacity="0.28" strokeWidth="2" />
          <motion.circle
            cx="16"
            cy="16"
            r="14.5"
            fill="none"
            stroke="#fff"
            strokeWidth="2"
            strokeLinecap="round"
            initial={false}
            animate={{ pathLength: active ? 1 : 0, opacity: active ? 1 : 0 }}
            transition={active ? { duration: 6, ease: 'linear', repeat: Infinity } : { duration: 0.25 }}
          />
        </svg>
        <Play className="ml-0.5 size-3 fill-current" aria-hidden="true" />
      </span>
      {hasVideo ? 'Watch the reel' : 'Promo Reel Coming Soon'}
    </span>
  )
}
