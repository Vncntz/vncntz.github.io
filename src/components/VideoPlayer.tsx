import { Maximize, Pause, Play, Volume2, VolumeX } from 'lucide-react'
import { motion } from 'motion/react'
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { formatTime } from '../lib/media'
import { snappy } from '../lib/motion'

interface VideoPlayerProps {
  src: string
  poster?: string
  title: string
  onError: () => void
}

const HIDE_AFTER_MS = 2200

export function VideoPlayer({ src, poster, title, onError }: VideoPlayerProps) {
  const frame = useRef<HTMLDivElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const hideTimer = useRef(0)
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(false)
  const [time, setTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [idle, setIdle] = useState(false)
  const showControls = !playing || !idle

  const wake = () => {
    setIdle(false)
    clearTimeout(hideTimer.current)
    hideTimer.current = window.setTimeout(() => setIdle(true), HIDE_AFTER_MS)
  }

  useEffect(() => {
    const element = video.current
    if (!element) return
    // Opening the modal was a click, so sound is normally allowed. If not, start muted.
    element.play().catch(() => {
      element.muted = true
      element.play().catch(() => {})
    })
    return () => clearTimeout(hideTimer.current)
  }, [])

  const togglePlay = () => {
    const element = video.current
    if (!element) return
    if (element.paused) element.play().catch(() => {})
    else element.pause()
    wake()
  }

  const toggleFullscreen = () => {
    if (document.fullscreenElement) {
      void document.exitFullscreen()
      return
    }
    // iPhones only allow the video itself to go full screen.
    const element = video.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null
    if (frame.current?.requestFullscreen) frame.current.requestFullscreen().catch(() => {})
    else element?.webkitEnterFullscreen?.()
  }

  return (
    <div
      ref={frame}
      className={`relative size-full bg-black ${showControls ? '' : 'cursor-none'}`}
      onPointerMove={wake}
      onFocus={wake}
      onKeyDown={wake}
    >
      <video
        ref={video}
        src={src}
        poster={poster}
        aria-label={title}
        playsInline
        className="size-full object-contain"
        onClick={togglePlay}
        onPlay={() => {
          setPlaying(true)
          wake()
        }}
        onPause={() => setPlaying(false)}
        onTimeUpdate={(event) => setTime(event.currentTarget.currentTime)}
        onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
        onVolumeChange={(event) => setMuted(event.currentTarget.muted)}
        onError={onError}
      />

      <motion.div
        initial={false}
        animate={{ opacity: showControls ? 1 : 0, y: showControls ? 0 : 12 }}
        transition={{ duration: 0.22 }}
        className={`glass absolute inset-x-3 bottom-3 flex items-center gap-1 rounded-full px-2 py-1 text-white [--glass:rgb(20_20_24/0.55)] [--glass-edge:rgb(255_255_255/0.14)] [--glass-top:rgb(255_255_255/0.24)] sm:inset-x-5 sm:bottom-5 ${
          showControls ? '' : 'pointer-events-none'
        }`}
      >
        <ControlButton label={playing ? 'Pause' : 'Play'} onClick={togglePlay}>
          {playing ? <Pause className="size-5 fill-current" strokeWidth={0} /> : <Play className="ml-0.5 size-5 fill-current" strokeWidth={0} />}
        </ControlButton>
        <span className="w-10 text-center text-[0.8125rem] tabular-nums">{formatTime(time)}</span>
        <input
          type="range"
          className="scrubber min-w-0 flex-1"
          aria-label="Seek"
          aria-valuetext={`${formatTime(time)} of ${formatTime(duration)}`}
          min={0}
          max={duration || 1}
          step={0.05}
          value={time}
          style={{ '--filled': `${duration ? (time / duration) * 100 : 0}%` } as CSSProperties}
          onChange={(event) => {
            const next = Number(event.target.value)
            setTime(next)
            if (video.current) video.current.currentTime = next
          }}
        />
        <span className="w-10 text-center text-[0.8125rem] text-white/70 tabular-nums max-sm:hidden">
          {formatTime(duration)}
        </span>
        <ControlButton
          label={muted ? 'Unmute' : 'Mute'}
          onClick={() => {
            if (video.current) video.current.muted = !video.current.muted
          }}
        >
          {muted ? <VolumeX className="size-5" /> : <Volume2 className="size-5" />}
        </ControlButton>
        <ControlButton label="Full screen" onClick={toggleFullscreen}>
          <Maximize className="size-[1.125rem]" />
        </ControlButton>
      </motion.div>
    </div>
  )
}

function ControlButton({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <motion.button
      type="button"
      aria-label={label}
      onClick={onClick}
      whileTap={{ scale: 0.86 }}
      transition={snappy}
      className="grid size-10 shrink-0 place-items-center rounded-full hover:bg-white/12"
    >
      {children}
    </motion.button>
  )
}
