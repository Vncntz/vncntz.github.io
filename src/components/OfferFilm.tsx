import { Mail } from 'lucide-react'
import { AnimatePresence, motion, useInView, useReducedMotion } from 'motion/react'
import { useEffect, useId, useRef, useState } from 'react'
import { film } from '../data/offers'
import { profile } from '../data/profile'
import { resolveAsset } from '../lib/media'
import { settle, snappy } from '../lib/motion'
import { Dialog } from './Dialog'
import { PromoBadge } from './PromoBadge'
import { VideoPlayer } from './VideoPlayer'

/** The film about the offers. One silent scene plays when it comes into view, and again under the pointer. */
export function OfferFilm({ typed }: { typed: string }) {
  const frame = useRef<HTMLDivElement>(null)
  const clip = useRef<HTMLVideoElement>(null)
  const still = useReducedMotion() ?? false
  const seen = useInView(frame, { amount: 0.6 })
  const [playing, setPlaying] = useState(false)
  const [open, setOpen] = useState(false)

  const play = () => {
    // play() rejects when the browser blocks it. The picture stays.
    if (!still) clip.current?.play().catch(() => {})
  }

  useEffect(() => {
    if (seen && !still && !open && !clip.current?.ended) clip.current?.play().catch(() => {})
    else clip.current?.pause()
  }, [seen, still, open])

  return (
    <>
      <motion.div
        ref={frame}
        className="mt-4 lg:mt-3"
        initial={{ opacity: 0, y: 44 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '0px 0px -12% 0px' }}
        transition={settle}
      >
        <motion.button
          type="button"
          onClick={() => setOpen(true)}
          onPointerEnter={(event) => event.pointerType === 'mouse' && play()}
          whileTap={{ scale: 0.985 }}
          transition={snappy}
          aria-label={`Watch the film: ${film.title}`}
          // Taller on phones, so the button sits under the picture.
          className="relative block aspect-[4/3] w-full overflow-hidden rounded-[1.75rem] bg-black sm:aspect-video"
        >
          <img
            src={resolveAsset(film.posterUrl)}
            alt=""
            loading="lazy"
            width={1280}
            height={720}
            className="absolute inset-0 size-full object-contain object-top"
          />
          <video
            ref={clip}
            src={resolveAsset(film.clipUrl)}
            muted
            playsInline
            preload="none"
            tabIndex={-1}
            aria-hidden="true"
            onPlaying={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            className={`pointer-events-none absolute inset-0 size-full object-contain object-top transition-opacity duration-500 ${playing ? '' : 'opacity-0'}`}
          />
          <PromoBadge label={`Watch the film, ${film.length}`} active={playing} />
        </motion.button>
      </motion.div>

      <AnimatePresence>{open && <FilmDialog typed={typed} onClose={() => setOpen(false)} />}</AnimatePresence>
    </>
  )
}

function FilmDialog({ typed, onClose }: { typed: string; onClose: () => void }) {
  const titleId = useId()
  const [failed, setFailed] = useState(false)
  const subject = encodeURIComponent(`A system for ${typed || 'my company'}`)

  return (
    <Dialog labelledBy={titleId} onClose={onClose} className="max-w-[min(68rem,calc((100svh-13rem)*1.7778))]">
      <div className="relative grid aspect-video place-items-center overflow-hidden rounded-[1.375rem] bg-black shadow-[0_40px_120px_rgb(0_0_0/0.6)] max-sm:rounded-xl">
        {failed ? (
          <p className="font-medium">This video didn’t load</p>
        ) : (
          <VideoPlayer
            src={resolveAsset(film.videoUrl)}
            poster={resolveAsset(film.posterUrl)}
            title={film.title}
            onError={() => setFailed(true)}
          />
        )}
      </div>
      <div className="relative mt-6 flex flex-wrap items-center justify-between gap-x-10 gap-y-4">
        <h2 id={titleId} className="max-w-[34rem] text-[clamp(1.5rem,3vw,2.125rem)] leading-tight tracking-[-0.03em]">
          {film.title}
        </h2>
        <a
          href={`mailto:${profile.email}?subject=${subject}`}
          className="button button-solid [--bg:#000] [--ink:#f5f5f7]"
        >
          <Mail className="size-[1.125rem]" aria-hidden="true" />
          Ask for a quote
        </a>
      </div>
    </Dialog>
  )
}
