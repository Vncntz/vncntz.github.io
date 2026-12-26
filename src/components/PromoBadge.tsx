import { Play } from 'lucide-react'
import { motion } from 'motion/react'

/** Glass badge on the poster. The ring sweeps round while the preview is running. */
export function PromoBadge({ label, active }: { label: string; active: boolean }) {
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
      {label}
    </span>
  )
}
