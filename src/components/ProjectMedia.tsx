import { useEffect, useRef, useState } from 'react'
import type { Project } from '../data/projects'
import { resolveAsset, resolveVideo } from '../lib/media'
import { Archipelago } from './artwork/Archipelago'
import { LitWindow } from './artwork/LitWindow'
import { Modules } from './artwork/Modules'
import { documents, recruitment, staffing } from './artwork/modules.scenes'

const artwork = {
  archipelago: Archipelago,
  modules: (props: { active: boolean }) => <Modules scene={staffing} {...props} />,
  pipeline: (props: { active: boolean }) => <Modules scene={recruitment} {...props} />,
  vault: (props: { active: boolean }) => <Modules scene={documents} {...props} />,
  window: LitWindow,
}

interface ProjectMediaProps {
  project: Project
  /** Plays the silent preview, or animates the artwork. */
  active: boolean
}

/** The picture on a card: the video's silent preview, else the thumbnail, else drawn artwork. */
export function ProjectMedia({ project, active }: ProjectMediaProps) {
  const video = resolveVideo(project.videoUrl)
  const thumbnail = project.thumbnailUrl && resolveAsset(project.thumbnailUrl)
  const [failed, setFailed] = useState(false)
  const Artwork = artwork[project.artwork]

  if (video?.kind === 'file' && !failed) {
    return <SilentPreview src={video.src} poster={thumbnail} active={active} onError={() => setFailed(true)} />
  }
  if (thumbnail) {
    return (
      <img
        src={thumbnail}
        alt=""
        loading="lazy"
        className={`size-full object-cover transition-transform duration-700 ease-out ${active ? 'scale-[1.04]' : ''}`}
      />
    )
  }
  return <Artwork active={active} />
}

function SilentPreview({
  src,
  poster,
  active,
  onError,
}: {
  src: string
  poster: string
  active: boolean
  onError: () => void
}) {
  const ref = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const video = ref.current
    if (!video) return
    if (active) {
      // play() rejects when the browser blocks it or the pointer leaves first. The poster stays.
      video.play().catch(() => {})
    } else {
      video.pause()
    }
  }, [active])

  return (
    <video
      ref={ref}
      // Without a thumbnail, "#t=0.1" makes the browser show an early frame instead of black.
      src={poster ? src : `${src}#t=0.1`}
      poster={poster || undefined}
      muted
      loop
      playsInline
      preload="metadata"
      tabIndex={-1}
      aria-hidden="true"
      onError={onError}
      className="size-full object-cover"
    />
  )
}
