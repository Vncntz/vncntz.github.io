import { ChevronsLeftRight } from 'lucide-react'
import { animate, motion, useMotionTemplate, useMotionValue, useReducedMotion, useTransform } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { orders } from '../../data/offers'
import { slug } from '../../lib/company'
import { follow } from '../../lib/motion'
import { DemoFrame, type DemoProps } from './DemoFrame'

/** Where the edge comes to rest: between the names and the amounts, so it cuts no number in two. */
const rest = 44

const row =
  'grid h-[2.625rem] grid-cols-[2.375rem_1fr_4.25rem_5.125rem] items-center gap-1.5 px-3 max-sm:text-[0.8125rem] sm:grid-cols-[4rem_1fr_6rem_7rem] sm:gap-2 sm:px-4'

/** The same orders in an old and a new system. Dragging the edge moves them across. */
export function UpgradeDemo({ company, live }: DemoProps) {
  const still = useReducedMotion() ?? false
  const moved = useMotionValue(still ? rest : 6)
  const [value, setValue] = useState(still ? rest : 6)
  const played = useRef(false)

  const clipPath = useMotionTemplate`inset(0 calc(100% - ${moved}%) 0 0)`
  const left = useTransform(moved, (now) => `${now}%`)

  useEffect(() => {
    if (!live || played.current || still) return
    const timer = window.setTimeout(() => {
      // The visitor may have started already.
      if (played.current) return
      played.current = true
      setValue(rest)
      animate(moved, rest, { type: 'spring', stiffness: 60, damping: 17 })
    }, 700)
    return () => clearTimeout(timer)
  }, [live, still, moved])

  const drag = (next: number) => {
    played.current = true
    setValue(next)
    animate(moved, next, { type: 'spring', ...follow, stiffness: 900, damping: 60 })
  }

  return (
    <DemoFrame
      title={`${company} orders`}
      hint={value > 96 ? 'All moved. Same four orders, nothing lost.' : 'Drag the edge to upgrade the old system.'}
    >
      <Old />
      <motion.div className="absolute inset-0" style={{ clipPath }}>
        <New company={company} />
      </motion.div>

      <motion.span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 -ml-px w-0.5 bg-lit shadow-[0_0_1.5rem_var(--lit)]"
        style={{ left }}
      >
        <span className="absolute top-1/2 left-1/2 grid size-11 -translate-1/2 place-items-center rounded-full bg-lit text-bg shadow-lg">
          <ChevronsLeftRight className="size-5" />
        </span>
      </motion.span>
      {/* Covers the example, so it can be dragged from anywhere and moved with the arrow keys. */}
      <input
        type="range"
        min={0}
        max={100}
        value={value}
        onChange={(event) => drag(event.target.valueAsNumber)}
        aria-label="How much of the old system has moved to the new one"
        aria-valuetext={`${value} percent moved`}
        className="absolute inset-0 size-full cursor-ew-resize touch-pan-y opacity-0"
      />
      <span className="pointer-events-none absolute inset-0 rounded-b-2xl [input:focus-visible+&]:shadow-[inset_0_0_0_2px_var(--lit)]" />
    </DemoFrame>
  )
}

function New({ company }: { company: string }) {
  return (
    <div className="flex size-full flex-col bg-raised text-[0.9375rem]">
      <div className={`${row} text-[0.8125rem] text-ink-3`}>
        <span>Order</span>
        <span>Customer</span>
        <span className="text-right">Total</span>
        <span className="pl-2">Status</span>
      </div>
      {orders.map((order) => (
        <div key={order.number} className={`${row} border-t border-line whitespace-nowrap`}>
          <span className="text-ink-2 tabular-nums">{order.number}</span>
          <span className="truncate font-medium">{order.customer}</span>
          <span className="text-right tabular-nums">₱{order.amount}</span>
          <span className="flex items-center gap-1.5 pl-2 text-[0.8125rem]">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-lit" />
            {order.status}
          </span>
        </div>
      ))}
      <p className="mt-auto truncate border-t border-line px-4 py-2.5 font-mono text-[0.8125rem] text-ink-2">
        <span className="text-lit">200</span> GET /{slug(company)}/orders
      </p>
    </div>
  )
}

/* An office program from the nineties. It keeps its own colours in both themes. */
function Old() {
  return (
    <div aria-hidden="true" className="absolute inset-0 flex flex-col bg-[#c3c3bd] font-mono text-[0.8125rem] text-[#111]">
      <div className={`${row} bg-[#10107a] text-white`}>
        <span>ORDNO</span>
        <span>CUST_NM</span>
        <span className="text-right">AMT</span>
        <span className="pl-2">STAT</span>
      </div>
      {orders.map((order) => (
        <div key={order.number} className={`${row} border-t border-[#8d8d86] whitespace-nowrap shadow-[inset_0_1px_0_#e9e9e4]`}>
          <span>{order.number}</span>
          <span className="truncate uppercase">{order.customer.replace('.', '')}</span>
          <span className="text-right">{order.amount.replace(',', '')}</span>
          <span className="pl-2">{order.code}</span>
        </div>
      ))}
      <p className="mt-auto truncate border-t border-[#8d8d86] px-4 py-2.5 text-right uppercase shadow-[inset_0_1px_0_#e9e9e4]">
        F3=EXIT F5=REFRESH
      </p>
    </div>
  )
}
