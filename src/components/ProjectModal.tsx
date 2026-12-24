import { useReducedMotion } from 'motion/react'
import { useId, useState } from 'react'
import type { Project } from '../data/projects'
import { resolveAsset, resolveVideo } from '../lib/media'
import { Dialog } from './Dialog'
import { ProjectLinks } from './ProjectLinks'
import { ProjectMedia } from './ProjectMedia'
import { VideoPlayer } from './VideoPlayer'

export function ProjectModal({ project, onClose }: { project: Project; onClose: () => void }) {
  const titleId = useId()
  const still = useReducedMotion() ?? false

  return (
    <Dialog labelledBy={titleId} onClose={onClose} className="max-w-[min(68rem,calc((100svh-15rem)*1.7778))]">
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
    </Dialog>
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
