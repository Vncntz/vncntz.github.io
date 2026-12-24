import { X } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { Project } from '../data/projects'
import { settle } from '../lib/motion'
import { resolveAsset, resolveVideo } from '../lib/media'
import { ProjectLinks } from './ProjectLinks'
import { ProjectMedia } from './ProjectMedia'
import { VideoPlayer } from './VideoPlayer'

const focusable = 'a[href], button:not([disabled]), input, video[controls], iframe'

export function ProjectModal({ project, onClose }: { project: Project; onClose: () => void }) {
  const dialog = useRef<HTMLDivElement>(null)
  const closeButton = useRef<HTMLButtonElement>(null)
  const titleId = useId()
  const still = useReducedMotion() ?? false

  // Hold the page still, keep focus inside, and give focus back on close.
  useEffect(() => {
    const opener = document.activeElement
    const root = document.documentElement
    const scrollbar = window.innerWidth - root.clientWidth
    root.style.overflow = 'hidden'
    document.body.style.paddingRight = `${scrollbar}px`
    closeButton.current?.focus({ preventScroll: true })

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !document.fullscreenElement) onClose()
      if (event.key !== 'Tab') return
      const items = [...(dialog.current?.querySelectorAll<HTMLElement>(focusable) ?? [])]
      const first = items[0]
      const last = items.at(-1)
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last?.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first?.focus()
      }
    }
    window.addEventListener('keydown', onKeyDown)

    return () => {
      window.removeEventListener('keydown', onKeyDown)
      root.style.overflow = ''
      document.body.style.paddingRight = ''
      if (opener instanceof HTMLElement) opener.focus({ preventScroll: true })
    }
  }, [onClose])

  return createPortal(
    <motion.div
      className="fixed inset-0 z-50 grid overflow-y-auto overscroll-contain bg-black/70 p-4 backdrop-blur-2xl sm:p-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22 }}
      onClick={(event) => event.target === event.currentTarget && onClose()}
    >
      <motion.div
        ref={dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative m-auto w-full max-w-[min(68rem,calc((100svh-15rem)*1.7778))] min-w-0 text-white max-sm:max-w-full"
        initial={{ scale: 0.86, y: 60, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.94, y: 24, opacity: 0, transition: { duration: 0.18 } }}
        transition={settle}
      >
        <div className="relative aspect-video overflow-hidden rounded-[1.375rem] bg-black shadow-[0_40px_120px_rgb(0_0_0/0.6)]">
          <Reel project={project} still={still} />
        </div>

        <div className="relative mt-6 grid items-start gap-x-10 gap-y-4 sm:grid-cols-[1fr_auto]">
          <div>
            <h2 id={titleId} className="text-[clamp(1.5rem,3vw,2.125rem)] leading-tight tracking-[-0.03em]">
              {project.title}
            </h2>
            <p className="mt-2 max-w-[38rem] text-white/72">{project.tagline}</p>
          </div>
          <div className="flex flex-wrap gap-2 [--ink:#f5f5f7] sm:max-w-xs sm:justify-end">
            {project.techStack.map((name) => (
              <span key={name} className="pill text-white/80 shadow-[inset_0_0_0_1px_rgb(255_255_255/0.2)]">
                {name}
              </span>
            ))}
            <ProjectLinks project={project} />
          </div>
        </div>

        <button
          ref={closeButton}
          type="button"
          onClick={onClose}
          aria-label="Close preview"
          className="glass absolute top-3 right-3 z-10 grid size-11 place-items-center rounded-full text-white [--glass:rgb(20_20_24/0.55)] [--glass-edge:rgb(255_255_255/0.14)] [--glass-top:rgb(255_255_255/0.24)]"
        >
          <X className="size-5" />
        </button>
      </motion.div>
    </motion.div>,
    document.body,
  )
}

/** The video, or the artwork with a note while there is no video yet. */
function Reel({ project, still }: { project: Project; still: boolean }) {
  const video = resolveVideo(project.videoUrl)
  const [failed, setFailed] = useState(false)

  if (video?.kind === 'embed') {
    return (
      <iframe
        src={video.src}
        title={`${project.title} promo reel`}
        allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
        allowFullScreen
        className="size-full"
      />
    )
  }
  if (video && !failed) {
    return (
      <VideoPlayer
        src={video.src}
        poster={project.thumbnailUrl ? resolveAsset(project.thumbnailUrl) : undefined}
        title={`${project.title} promo reel`}
        onError={() => setFailed(true)}
      />
    )
  }
  return (
    <>
      <ProjectMedia project={{ ...project, videoUrl: '' }} active={!still} />
      <p className="glass absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full px-5 py-2.5 text-center font-medium whitespace-nowrap [--glass:rgb(20_20_24/0.55)] [--glass-edge:rgb(255_255_255/0.14)] [--glass-top:rgb(255_255_255/0.24)] sm:bottom-6">
        {failed ? 'This video didn’t load' : 'Promo Reel Coming Soon'}
      </p>
    </>
  )
}
