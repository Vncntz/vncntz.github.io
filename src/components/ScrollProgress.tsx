import { motion, useScroll, useSpring } from 'motion/react'
import { follow } from '../lib/motion'

export function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, follow)

  return (
    <motion.div
      aria-hidden="true"
      className="fixed inset-x-0 top-0 z-50 h-[2px] origin-left bg-lit"
      style={{ scaleX }}
    />
  )
}
