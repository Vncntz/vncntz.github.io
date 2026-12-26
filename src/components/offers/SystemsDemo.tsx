import { motion } from 'motion/react'
import { useId, useState } from 'react'
import { settle } from '../../lib/motion'
import type { DemoProps } from './DemoFrame'
import { HireDemo } from './HireDemo'
import { SalesDemo } from './SalesDemo'

const chains = [
  { name: 'Sales', Demo: SalesDemo },
  { name: 'Hiring', Demo: HireDemo },
]

/** Two chains of systems. In both, one tap at the start reaches the end. */
export function SystemsDemo(props: DemoProps) {
  const group = useId()
  const [picked, setPicked] = useState(0)
  const { Demo } = chains[picked]!

  const picker = (
    <span role="group" aria-label="Example" className="flex rounded-full bg-ink/8 p-0.5">
      {chains.map(({ name }, index) => (
        <button
          key={name}
          type="button"
          aria-pressed={index === picked}
          onClick={() => setPicked(index)}
          className={`relative h-8 rounded-full px-3 font-medium transition-colors ${index === picked ? 'text-bg' : 'text-ink-2 hover:text-ink'}`}
        >
          {index === picked && (
            <motion.span layoutId={group} transition={settle} className="absolute inset-0 rounded-full bg-ink" />
          )}
          <span className="relative">{name}</span>
        </button>
      ))}
    </span>
  )

  return <Demo {...props} picker={picker} />
}
