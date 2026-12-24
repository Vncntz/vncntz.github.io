import { X } from 'lucide-react'
import { motion } from 'motion/react'
import { useEffect, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { settle } from '../lib/motion'

const focusable = 'a[href], button:not([disabled]), input, video[controls], iframe'

interface DialogProps {
  /** Id of the heading inside that names the dialog. */
  labelledBy: string
  onClose: () => void
  className?: string
  children: ReactNode
}

/** A pop-up over the page. Close it with Escape, the button, or a click outside. */
export function Dialog({ labelledBy, onClose, className = '', children }: DialogProps) {
  const dialog = useRef<HTMLDivElement>(null)
  const closeButton = useRef<HTMLButtonElement>(null)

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
        aria-labelledby={labelledBy}
        className={`relative m-auto w-full min-w-0 text-white max-sm:max-w-full ${className}`}
        initial={{ scale: 0.86, y: 60, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.94, y: 24, opacity: 0, transition: { duration: 0.18 } }}
        transition={settle}
      >
        {children}

        <button
          ref={closeButton}
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="glass absolute top-3 right-3 z-10 grid size-11 place-items-center rounded-full text-white [--glass:rgb(20_20_24/0.55)] [--glass-edge:rgb(255_255_255/0.14)] [--glass-top:rgb(255_255_255/0.24)]"
        >
          <X className="size-5" />
        </button>
      </motion.div>
    </motion.div>,
    document.body,
  )
}
