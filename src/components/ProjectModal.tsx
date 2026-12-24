import { Play } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { useId, useState } from 'react'
import type { Project, Screenshot } from '../data/projects'
import { resolveAsset, resolveVideo } from '../lib/media'
import { snappy } from '../lib/motion'
import { Dialog } from './Dialog'
import { ProjectLinks } from './ProjectLinks'
import { ProjectMedia } from './ProjectMedia'
import { VideoPlayer } from './VideoPlayer'

export function ProjectModal({ project, onClose }: { project: Project; onClose: () => void }) {
  const titleId = useId()
  const still = useReducedMotion() ?? false
  const screenshots = project.screenshots ?? []
  const hasVideo = Boolean(project.videoUrl)
  // null is the reel. Without one, open on the first screenshot.
  const [shown, setShown] = useState<Screenshot | null>(hasVideo ? null : (screenshots[0] ?? null))

  return (
    <Dialog
      labelledBy={titleId}
      onClose={onClose}
      className={
        screenshots.length > 0
          ? 'max-w-[min(68rem,calc((100svh-21.5rem)*1.7778))]'
          : 'max-w-[min(68rem,calc((100svh-15rem)*1.7778))]'
      }
    >
      <div className="relative aspect-video overflow-hidden rounded-[1.375rem] bg-black shadow-[0_40px_120px_rgb(0_0_0/0.6)] max-sm:rounded-xl">
        {shown ? (
          <motion.img
            key={shown.src}
            src={resolveAsset(shown.src)}
            alt={shown.caption}
            width={1920}
            height={1080}
            className="size-full object-cover"
            initial={{ opacity: 0.35 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.25 }}
          />
        ) : (
          <Reel project={project} still={still} />
        )}
      </div>

      {screenshots.length > 0 && (
        <Strip project={project} screenshots={screenshots} hasVideo={hasVideo} shown={shown} onShow={setShown} />
      )}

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
    </Dialog>
  )
}

interface StripProps {
  project: Project
  screenshots: Screenshot[]
  hasVideo: boolean
  shown: Screenshot | null
  onShow: (screenshot: Screenshot | null) => void
}

/** Small pictures to switch between, with the caption of the one on show. */
function Strip({ project, screenshots, hasVideo, shown, onShow }: StripProps) {
  const button = 'relative aspect-video w-24 min-w-0 overflow-hidden rounded-lg transition-opacity sm:w-28'
  const state = (current: boolean) =>
    current ? 'shadow-[0_0_0_2px_#000,0_0_0_4px_#f5f5f7]' : 'opacity-60 hover:opacity-100'

  return (
    <div className="relative mt-4 flex flex-wrap items-center gap-x-6 gap-y-3">
      <div role="group" aria-label={`${project.title} screenshots`} className="flex min-w-0 gap-3">
        {hasVideo && (
          <motion.button
            type="button"
            aria-label="Promo reel"
            aria-pressed={shown === null}
            onClick={() => onShow(null)}
            whileTap={{ scale: 0.95 }}
            transition={snappy}
            className={`${button} grid place-items-center bg-white/12 ${state(shown === null)}`}
          >
            <Play className="ml-0.5 size-5 fill-current" aria-hidden="true" />
          </motion.button>
        )}
        {screenshots.map((screenshot, index) => (
          <motion.button
            key={screenshot.src}
            type="button"
            aria-label={`Screenshot ${index + 1} of ${screenshots.length}`}
            aria-pressed={screenshot === shown}
            onClick={() => onShow(screenshot)}
            whileTap={{ scale: 0.95 }}
            transition={snappy}
            className={`${button} ${state(screenshot === shown)}`}
          >
            <img src={resolveAsset(screenshot.src)} alt="" className="size-full object-cover" />
          </motion.button>
        ))}
      </div>
      <p className="min-w-0 flex-1 basis-56 text-[0.9375rem] leading-snug text-white/72" aria-live="polite">
        {shown?.caption}
        {shown && project.screenshotNote && <span className="block text-white/55">{project.screenshotNote}</span>}
      </p>
      {!hasVideo && (
        <p className="rounded-full px-4 py-2 text-[0.9375rem] font-medium whitespace-nowrap shadow-[inset_0_0_0_1px_rgb(255_255_255/0.2)]">
          Promo Reel Coming Soon
        </p>
      )}
    </div>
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
