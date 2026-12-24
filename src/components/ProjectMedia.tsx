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

/**
 * The picture on a card: a thumbnail or screenshot, with the short clip over it while active. A reel with no clip of
 * its own is its own preview. Without any of these, the card is drawn.
 */
export function ProjectMedia({ project, active }: ProjectMediaProps) {
  const video = resolveVideo(project.videoUrl)
  const thumbnail = project.thumbnailUrl && resolveAsset(project.thumbnailUrl)
  const screenshot = project.screenshots?.[0]
  const [failed, setFailed] = useState(false)
  const Artwork = artwork[project.artwork]

  if (video?.kind === 'file' && !project.clipUrl && !failed) {
    return <SilentPreview src={video.src} poster={thumbnail} active={active} onError={() => setFailed(true)} />
  }
  return (
    <>
      {thumbnail ? (
        <img
          src={thumbnail}
          alt=""
          loading="lazy"
          className={`size-full object-cover transition-transform duration-700 ease-out ${active ? 'scale-[1.04]' : ''}`}
        />
      ) : screenshot ? (
        <AppWindow src={resolveAsset(screenshot.src)} active={active} />
      ) : (
        <Artwork active={active} />
      )}
      {project.clipUrl && <Clip src={resolveAsset(project.clipUrl)} active={active} />}
    </>
  )
}

/** An app screen set into the card like an open window, large enough to read, running off the far corner. */
function AppWindow({ src, active }: { src: string; active: boolean }) {
  return (
    <span className="absolute inset-0 block bg-[radial-gradient(120%_90%_at_15%_0%,#34363f,#17181c_70%)]">
      <img
        src={src}
        alt=""
        loading="lazy"
        width={1920}
        height={1080}
        className={`absolute top-[11%] left-[8%] h-auto w-[136%] max-w-none rounded-tl-xl shadow-[0_0_0_1px_rgb(255_255_255/0.14),0_30px_80px_rgb(0_0_0/0.55)] transition-transform duration-700 ease-out ${active ? '-translate-x-[3%] -translate-y-[2%]' : ''}`}
      />
    </span>
  )
}

/** Fades in over the picture while the card is active. Nothing is downloaded before that. */
function Clip({ src, active }: { src: string; active: boolean }) {
  const ref = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    const video = ref.current
    if (!video) return
    if (active) {
      // play() rejects when the browser blocks it or the pointer leaves first. The picture stays.
      video.play().catch(() => {})
    } else {
      video.pause()
    }
  }, [active])

  return (
    <video
      ref={ref}
      src={src}
      muted
      loop
      playsInline
      preload="none"
      tabIndex={-1}
      aria-hidden="true"
      onPlaying={() => setPlaying(true)}
      onPause={() => setPlaying(false)}
      className={`pointer-events-none absolute inset-0 size-full object-cover transition-opacity duration-500 ${active && playing ? '' : 'opacity-0'}`}
    />
  )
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
      className="pointer-events-none size-full object-cover"
    />
  )
}
