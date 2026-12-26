import { BookOpenCheck, Boxes, ShoppingCart } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { products } from '../../data/offers'
import { settle, snappy } from '../../lib/motion'
import { DemoFrame, type DemoProps } from './DemoFrame'

const full = 8
const low = 2
const peso = (amount: number) => `₱${amount.toLocaleString('en-PH')}`

interface Sale {
  id: number
  product: number
}

const lane = 'flex min-w-0 flex-col px-2 pt-3 sm:px-3'
const heading = 'flex h-6 items-center whitespace-nowrap gap-2 px-1 text-[0.8125rem] font-medium text-ink-2 sm:text-[0.9375rem]'
/* The rows of the till and the stock list line up, so a sale can cross from one to the other. */
const row = 'h-[3.375rem] rounded-xl'

/** Selling one thing updates the stock and the accounts. */
export function SalesDemo({ company, live, picker }: DemoProps & { picker: ReactNode }) {
  const still = useReducedMotion() ?? false
  const [stock, setStock] = useState(() => products.map(() => full))
  /** Sales on their way across, then in the accounts, newest first. */
  const [moving, setMoving] = useState<Sale[]>([])
  const [booked, setBooked] = useState<Sale[]>([])
  const nextId = useRef(0)
  const played = useRef(false)

  const book = (sale: Sale) => {
    setMoving((all) => all.filter(({ id }) => id !== sale.id))
    setBooked((all) => (all.some(({ id }) => id === sale.id) ? all : [sale, ...all]))
  }

  const sell = useCallback(
    (product: number) => {
      const sale = { id: nextId.current++, product }
      setStock((now) => now.map((count, i) => (i === product ? Math.max(0, count - 1) : count)))
      if (still) setBooked((all) => [sale, ...all])
      else setMoving((all) => [...all, sale])
    },
    [still],
  )

  // The first time, one sale goes through by itself.
  useEffect(() => {
    if (!live || played.current) return
    const timer = window.setTimeout(() => {
      // The visitor may have started already.
      if (!played.current) sell(0)
      played.current = true
    }, 900)
    return () => clearTimeout(timer)
  }, [live, sell])

  // Whatever runs low is ordered, and arrives a moment later.
  const runningLow = stock.some((count) => count <= low)
  useEffect(() => {
    if (!runningLow) return
    const timer = window.setTimeout(() => setStock((now) => now.map((count) => (count <= low ? full : count))), 2200)
    return () => clearTimeout(timer)
  }, [runningLow, stock])

  const total = booked.reduce((sum, { product }) => sum + products[product]!.price, 0)

  return (
    <DemoFrame
      title={`${company} shop`}
      aside={picker}
      hint={
        runningLow
          ? 'Running low, so it orders more by itself.'
          : booked.length > 0
            ? 'One sale. Stock and accounts are already right.'
            : 'Tap an item to sell it.'
      }
    >
      <div className="relative grid h-full grid-cols-3 divide-x divide-line">
        <section aria-label="Point of sale" className={lane}>
          <p className={heading}>
            <ShoppingCart className="size-4 shrink-0 max-sm:hidden" strokeWidth={1.75} aria-hidden="true" />
            Point of sale
          </p>
          <ul className="mt-3 grid grid-cols-1 gap-2">
            {products.map(({ name, price }, index) => (
              <li key={name}>
                <motion.button
                  type="button"
                  disabled={stock[index] === 0}
                  onClick={() => {
                    played.current = true
                    sell(index)
                  }}
                  whileTap={{ scale: 0.94 }}
                  transition={snappy}
                  aria-label={`Sell a ${name.toLowerCase()} for ${peso(price)}`}
                  className={`${row} flex w-full flex-col justify-center bg-ink/10 px-3 text-left leading-tight hover:bg-ink/18 disabled:opacity-50 sm:flex-row sm:items-center sm:justify-between`}
                >
                  <span className="font-medium">{name}</span>
                  <span className="text-[0.8125rem] text-ink-2 tabular-nums sm:text-[0.9375rem]">{peso(price)}</span>
                </motion.button>
              </li>
            ))}
          </ul>
        </section>

        <section aria-label="Inventory" className={lane}>
          <p className={heading}>
            <Boxes className="size-4 shrink-0 max-sm:hidden" strokeWidth={1.75} aria-hidden="true" />
            Inventory
          </p>
          <ul className="mt-3 grid grid-cols-1 gap-2">
            {products.map(({ name }, index) => {
              const count = stock[index]!
              return (
                <li key={name} className={`${row} flex flex-col justify-center gap-2 px-1`}>
                  <span className="flex justify-between gap-2 text-[0.8125rem] leading-none sm:text-[0.9375rem]">
                    <span className="truncate max-sm:hidden">{name}</span>
                    <span className={`whitespace-nowrap tabular-nums ${count <= low ? 'text-lit' : 'text-ink-2'}`}>
                      {count <= low ? 'Ordering' : `${count} left`}
                    </span>
                  </span>
                  <span aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-ink/12">
                    <motion.span
                      className="block size-full origin-left rounded-full bg-lit"
                      initial={false}
                      animate={{ scaleX: count / full }}
                      transition={{ ...settle, delay: still ? 0 : 0.3 }}
                    />
                  </span>
                </li>
              )
            })}
          </ul>
        </section>

        <section aria-label="Accounts" className={`${lane} overflow-hidden`}>
          <p className={heading}>
            <BookOpenCheck className="size-4 shrink-0 max-sm:hidden" strokeWidth={1.75} aria-hidden="true" />
            Accounts
          </p>
          <p className="mt-3 px-1">
            <motion.span
              key={total}
              className="block font-display text-[1.375rem] leading-none font-semibold tracking-[-0.03em] tabular-nums sm:text-[2rem]"
              initial={{ opacity: 0.3, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={snappy}
            >
              {peso(total)}
            </motion.span>
            <span className="mt-1.5 block text-[0.8125rem] leading-tight text-ink-2">Sales today</span>
          </p>
          <ul className="mt-3 border-t border-line text-[0.8125rem] sm:text-[0.9375rem]">
            <AnimatePresence initial={false} mode="popLayout">
              {booked.slice(0, 3).map(({ id, product }) => (
                <motion.li
                  key={id}
                  layout={!still}
                  initial={{ opacity: 0, x: -24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0 }}
                  transition={settle}
                  className="flex justify-between gap-2 px-1 pt-2"
                >
                  <span>{products[product]!.name}</span>
                  <span className="text-ink-2 tabular-nums max-sm:hidden">+{peso(products[product]!.price)}</span>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        </section>

        {/* The sale itself: a light that runs along its row, through the stock and into the accounts. */}
        {moving.map((sale) => (
          <motion.span
            key={sale.id}
            aria-hidden="true"
            className="pointer-events-none absolute left-0 h-[3.375rem] w-1/3"
            style={{ top: `calc(3rem + ${sale.product} * 3.875rem)` }}
            initial={{ x: '0%', opacity: 0 }}
            animate={{ x: '200%', opacity: [0, 1, 1, 0] }}
            transition={{ duration: 0.75, ease: [0.45, 0, 0.3, 1] }}
            onAnimationComplete={() => book(sale)}
          >
            <span className="absolute inset-x-2 inset-y-0 rounded-xl bg-gradient-to-r from-transparent to-lit/40 shadow-[1px_0_0_var(--lit)]" />
          </motion.span>
        ))}
      </div>
    </DemoFrame>
  )
}
