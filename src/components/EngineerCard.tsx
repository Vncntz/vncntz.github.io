import { Link2, Lock, LockOpen, Nfc, Wallet, type LucideIcon } from 'lucide-react'
import { AnimatePresence, motion, useTransform, type MotionValue } from 'motion/react'
import { profile } from '../data/profile'
import { snappy } from '../lib/motion'
import { Capiz } from './Capiz'

export interface CardState {
  locked: boolean
  pin: boolean
  linked: boolean
  held: boolean
  /** What the card says right now. */
  message: string
}

export const newCard: CardState = {
  locked: false,
  pin: false,
  linked: false,
  held: false,
  message: 'Active',
}

function statusIcon(state: CardState): LucideIcon {
  if (state.locked) return Lock
  if (state.held) return Wallet
  if (state.linked) return Link2
  return LockOpen
}

interface EngineerCardProps {
  state: CardState
  lightX: MotionValue<number>
  lightY: MotionValue<number>
  glow: MotionValue<number>
}

export function EngineerCard({ state, lightX, lightY, glow }: EngineerCardProps) {
  const glossX = useTransform(lightX, [-0.4, 1.4], ['-45%', '45%'])
  const Icon = statusIcon(state)

  return (
    <div className="card">
      {/* Three stacked slivers give the card a real edge when it tilts. */}
      {[-3, -2, -1].map((depth) => (
        <div key={depth} className="card-edge" style={{ transform: `translateZ(${depth}px)` }} />
      ))}

      <div className="card-face">
        <motion.div
          className="card-inlay"
          initial={false}
          animate={{ opacity: state.locked ? 0.16 : 1 }}
          transition={{ duration: 0.45 }}
        >
          <Capiz
            columns={7}
            lightX={lightX}
            lightY={lightY}
            glow={glow}
            spread={0.5}
            seed={21}
            className="size-full"
          />
        </motion.div>
        <motion.div className="card-gloss" style={{ x: glossX }} />

        <div className="absolute inset-0 flex flex-col justify-between p-[5.4cqw]">
          <div className="flex items-start justify-between">
            <div className="flex h-[5.4cqw] items-center overflow-hidden text-[2.9cqw] leading-none font-medium">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={state.message}
                  className="flex items-center gap-[1.4cqw] whitespace-nowrap"
                  initial={{ y: '110%', opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: '-110%', opacity: 0 }}
                  transition={snappy}
                >
                  <Icon className="size-[3.4cqw]" strokeWidth={2} />
                  {state.message}
                </motion.span>
              </AnimatePresence>
            </div>
            <PinDots set={state.pin} />
          </div>

          <div className="flex items-center gap-[2.6cqw]">
            <Chip />
            <Nfc className="size-[6cqw] opacity-70" strokeWidth={1.5} />
          </div>

          <div>
            <div className="font-display text-[5.1cqw] leading-tight font-semibold tracking-[-0.025em]">
              {profile.name}
            </div>
            <div className="text-[3cqw] leading-snug text-white/65">{profile.role}</div>
          </div>
        </div>
      </div>
    </div>
  )
}

function PinDots({ set }: { set: boolean }) {
  return (
    <div className="flex h-[5.4cqw] items-center gap-[1.1cqw]" aria-hidden="true">
      {[0, 1, 2, 3].map((dot) => (
        <motion.span
          key={dot}
          className="size-[1.7cqw] rounded-full bg-white shadow-[0_0_0.8cqw_rgb(0_0_0/0.6)]"
          initial={false}
          animate={{ scale: set ? 1 : 0, opacity: set ? 1 : 0 }}
          transition={{ ...snappy, delay: set ? dot * 0.09 : 0 }}
        />
      ))}
    </div>
  )
}

function Chip() {
  return (
    <svg viewBox="0 0 52 40" className="w-[11.5cqw]" aria-hidden="true">
      <defs>
        <linearGradient id="chip" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f3dfb8" />
          <stop offset="0.5" stopColor="#c9a86c" />
          <stop offset="1" stopColor="#ecd5a6" />
        </linearGradient>
      </defs>
      <rect width="52" height="40" rx="7" fill="url(#chip)" />
      <path
        d="M0 13h15M0 27h15M37 13h15M37 27h15M15 0v40M37 0v40M15 20h22"
        fill="none"
        stroke="#5e4722"
        strokeOpacity="0.55"
        strokeWidth="1.2"
      />
      <rect x="15" y="9" width="22" height="22" rx="5" fill="url(#chip)" stroke="#5e4722" strokeOpacity="0.55" strokeWidth="1.2" />
    </svg>
  )
}
