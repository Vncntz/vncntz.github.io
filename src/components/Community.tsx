import { ChevronLeft, ChevronRight } from 'lucide-react'
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'motion/react'
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { events, type CommunityEvent, type Photo } from '../data/community'
import { resolveAsset } from '../lib/media'
import { follow, settle, snappy } from '../lib/motion'
import { ratio, toRows } from '../lib/rows'
import { useMediaQuery } from '../lib/useMediaQuery'
import { Dialog } from './Dialog'

const [main, ...others] = events

const where = (event: CommunityEvent) => [event.host, event.place, event.date].filter(Boolean).join(', ')

interface OpenPhoto {
  photos: Photo[]
  index: number
}

export function Community() {
  const [open, setOpen] = useState<OpenPhoto | null>(null)
  const close = useCallback(() => setOpen(null), [])

  return (
    <section id="community" className="scroll-mt-10 overflow-x-clip py-24 sm:py-36">
      <div className="shell">
        <h2 className="title-section">Community</h2>

        <motion.div
          id={main.id}
          className="mt-10 grid scroll-mt-28 gap-x-16 gap-y-4 sm:mt-14 lg:grid-cols-[1.1fr_1fr] lg:items-end"
          initial={{ opacity: 0, y: 32 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '0px 0px -12% 0px' }}
          transition={settle}
        >
          <div>
            <h3 className="text-[clamp(1.6rem,3.6vw,2.75rem)] leading-[1.1] tracking-[-0.03em]">
              {main.role} at {main.title}
            </h3>
            {(main.host || main.place) && <p className="mt-2 text-ink-2">{where(main)}</p>}
          </div>
          {main.summary && <p className="max-w-[34rem] text-ink-2">{main.summary}</p>}
        </motion.div>

        {main.photos.length > 0 && <PhotoWall photos={main.photos} onOpen={(index) => setOpen({ photos: main.photos, index })} />}

        <ul className="mt-14 sm:mt-20">
          {others.map((event) => (
            <li
              key={event.id}
              id={event.id}
              className="scroll-mt-28 border-t border-line py-7"
            >
              <div className="grid gap-x-16 gap-y-2 lg:grid-cols-[1.1fr_1fr]">
                <div>
                  <h3 className="text-[clamp(1.25rem,2vw,1.5rem)] leading-tight tracking-[-0.025em]">{event.title}</h3>
                  <p className="mt-1 text-ink-2">
                    {event.role}. {where(event)}
                  </p>
                </div>
                {event.summary && <p className="max-w-[34rem] text-ink-2">{event.summary}</p>}
              </div>
              {event.photos.length > 0 && (
                <PhotoWall small photos={event.photos} onOpen={(index) => setOpen({ photos: event.photos, index })} />
              )}
            </li>
          ))}
        </ul>
      </div>

      <AnimatePresence>
        {open && (
          <PhotoModal {...open} onChange={(index) => setOpen({ photos: open.photos, index })} onClose={close} />
        )}
      </AnimatePresence>
    </section>
  )
}

interface PhotosProps {
  photos: Photo[]
  /** One low row on a wide screen, for the events below the first. */
  small?: boolean
  onOpen: (index: number) => void
}

/** A pile of prints that deals itself out into rows as the page scrolls. */
function PhotoWall({ photos, small = false, onOpen }: PhotosProps) {
  const wall = useRef<HTMLUListElement>(null)
  const { scrollYProgress } = useScroll({ target: wall, offset: ['start 0.8', 'start 0.25'] })
  const dealt = useSpring(scrollYProgress, follow)
  const phone = useMediaQuery('(max-width: 639px)')
  const rows = toRows(photos, phone ? 1.8 : small ? 6 : 3)

  return (
    <ul ref={wall} className={`relative flex flex-col gap-2.5 sm:gap-4 ${small ? 'mt-7 sm:mt-10' : 'mt-10 sm:mt-16'}`}>
      {rows.map((row, n) => {
        const first = rows.slice(0, n).reduce((sum, { length }) => sum + length, 0)
        const wide = row.reduce((sum, photo) => sum + ratio(photo), 0)
        return (
          <li key={row[0]!.src}>
            {/* The limit stops one tall photo from filling the whole screen. */}
            <ul className="flex gap-2.5 sm:gap-4" style={{ maxWidth: `${wide * 34}rem` }}>
              {row.map((photo, i) => (
                <Print
                  key={photo.src}
                  photo={photo}
                  index={first + i}
                  count={photos.length}
                  dealt={dealt}
                  onOpen={() => onOpen(first + i)}
                />
              ))}
            </ul>
          </li>
        )
      })}
    </ul>
  )
}

/** How each print leans in the pile, in degrees. */
const leans = [-5, 4, -9, 8, -2, 11, -12]

interface PrintProps {
  photo: Photo
  index: number
  count: number
  dealt: MotionValue<number>
  onOpen: () => void
}

function Print({ photo, index, count, dealt, onOpen }: PrintProps) {
  const print = useRef<HTMLLIElement>(null)
  const still = useReducedMotion() ?? false
  const [toPile, setToPile] = useState({ x: 0, y: 0 })

  // The pile hangs from the top middle of the wall, clear of the text above. Offsets leave transforms out, so this stays true mid-deal.
  useLayoutEffect(() => {
    const item = print.current
    // The wall. Its ref is not set yet when this first runs.
    const area = item?.offsetParent
    if (!item || !(area instanceof HTMLElement)) return
    const measure = () =>
      setToPile({
        x: area.offsetWidth / 2 - (item.offsetLeft + item.offsetWidth / 2),
        y: area.offsetWidth * 0.06 - item.offsetTop - item.offsetHeight * 0.07,
      })
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(area)
    return () => observer.disconnect()
  }, [])

  // The top print goes first, and the last one lands as the wall reaches its place.
  const start = count > 1 ? (index / (count - 1)) * 0.35 : 0
  const away = useTransform(dealt, [start, start + 0.65], [1, 0])
  const x = useTransform(away, (a) => (still ? 0 : a * toPile.x))
  const y = useTransform(away, (a) => (still ? 0 : a * toPile.y))
  const rotate = useTransform(away, (a) => (still ? 0 : a * leans[index % leans.length]!))
  const scale = useTransform(away, (a) => (still ? 1 : 1 - a * 0.14))

  return (
    <motion.li
      ref={print}
      className="min-w-0"
      style={{ x, y, rotate, scale, zIndex: count - index, flex: `${ratio(photo)} 1 0`, aspectRatio: ratio(photo) }}
    >
      <PhotoButton photo={photo} onOpen={onOpen} />
    </motion.li>
  )
}

function PhotoButton({ photo, onOpen }: { photo: Photo; onOpen: () => void }) {
  return (
    <motion.button
      type="button"
      onClick={onOpen}
      whileTap={{ scale: 0.98 }}
      transition={snappy}
      className="group block size-full overflow-hidden rounded-[1.125rem] bg-raised shadow-[0_0_0_1px_var(--line),var(--shadow)]"
    >
      <img
        src={resolveAsset(photo.src)}
        alt={photo.caption}
        width={photo.width}
        height={photo.height}
        loading="lazy"
        className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
      />
    </motion.button>
  )
}

interface PhotoModalProps {
  photos: Photo[]
  index: number
  onChange: (index: number) => void
  onClose: () => void
}

function PhotoModal({ photos, index, onChange, onClose }: PhotoModalProps) {
  const titleId = useId()
  const photo = photos[index]!
  const step = useCallback(
    (by: number) => onChange((index + by + photos.length) % photos.length),
    [index, onChange, photos.length],
  )

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') step(-1)
      if (event.key === 'ArrowRight') step(1)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [step])

  return (
    <Dialog labelledBy={titleId} onClose={onClose} className="max-w-[72rem]">
      <img
        key={photo.src}
        src={resolveAsset(photo.src)}
        alt=""
        width={photo.width}
        height={photo.height}
        className="mx-auto h-auto max-h-[calc(100svh-11rem)] w-auto max-w-full rounded-[1.125rem] object-contain"
      />
      <div className="mt-5 flex items-center justify-between gap-6 [--bg:#000] [--ink:#f5f5f7]">
        <h2 id={titleId} className="font-sans text-[1.0625rem] leading-snug font-normal">
          {photo.caption}
        </h2>
        {photos.length > 1 && (
          <div className="flex shrink-0 items-center gap-2">
            <span className="mr-2 text-[0.9375rem] text-white/72 tabular-nums">
              {index + 1} of {photos.length}
            </span>
            <button type="button" aria-label="Previous photo" onClick={() => step(-1)} className="button button-quiet button-round">
              <ChevronLeft className="size-5" aria-hidden="true" />
            </button>
            <button type="button" aria-label="Next photo" onClick={() => step(1)} className="button button-quiet button-round">
              <ChevronRight className="size-5" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </Dialog>
  )
}
