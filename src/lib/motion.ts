import type { Transition } from 'motion/react'

/** Answers a tap: quick, with a hint of give. */
export const snappy: Transition = { type: 'spring', stiffness: 420, damping: 34 }

/** Moves something large: panels, filters, the modal. */
export const settle: Transition = { type: 'spring', stiffness: 240, damping: 30 }

/** Smooths scroll and pointer input so a notched mouse wheel does not step. */
export const follow = { stiffness: 180, damping: 32, mass: 0.6 }
