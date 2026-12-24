import { ArrowUp, MessageCircle, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { answers, suggestions } from '../data/answers'
import { profile } from '../data/profile'
import { createAsk, type Answer, type Found } from '../lib/ask'
import { settle, snappy } from '../lib/motion'
import { useMediaQuery } from '../lib/useMediaQuery'
import { ToolIcon } from './ToolIcons'

const ask = createAsk(answers)

interface Exchange extends Found {
  question: string
}

/** A chat over answers that are already written in data/answers.ts. Nothing typed here leaves the page. */
export function Ask() {
  const [open, setOpen] = useState(false)
  const [exchanges, setExchanges] = useState<Exchange[]>([])
  const button = useRef<HTMLButtonElement>(null)

  const close = () => {
    setOpen(false)
    button.current?.focus({ preventScroll: true })
  }

  return (
    <div className="pointer-events-none fixed inset-x-3 bottom-3 z-40 flex flex-col items-end sm:inset-x-6 sm:bottom-6 print:hidden">
      <AnimatePresence>
        {open && (
          <Panel
            exchanges={exchanges}
            onAsk={(question) => setExchanges((before) => [...before, { question, ...ask(question) }])}
            onClose={close}
            onLeave={() => setOpen(false)}
          />
        )}
      </AnimatePresence>

      <motion.button
        ref={button}
        type="button"
        onClick={() => setOpen(true)}
        aria-expanded={open}
        tabIndex={open ? -1 : undefined}
        whileTap={{ scale: 0.95 }}
        initial={false}
        animate={open ? { opacity: 0, scale: 0.9 } : { opacity: 1, scale: 1 }}
        transition={snappy}
        className={`glass absolute right-0 bottom-0 inline-flex min-h-12 items-center gap-2 rounded-full px-5 font-medium ${
          open ? '' : 'pointer-events-auto'
        }`}
      >
        <MessageCircle className="size-[1.125rem] text-lit" aria-hidden="true" />
        Ask me
      </motion.button>
    </div>
  )
}

interface PanelProps {
  exchanges: Exchange[]
  onAsk: (question: string) => void
  onClose: () => void
  /** Closes the panel without taking focus back, for links that move the page. */
  onLeave: () => void
}

function Panel({ exchanges, onAsk, onClose, onLeave }: PanelProps) {
  const titleId = useId()
  const [draft, setDraft] = useState('')
  const panel = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const log = useRef<HTMLDivElement>(null)
  const latest = useRef<HTMLLIElement>(null)
  const touch = useMediaQuery('(pointer: coarse)')
  const phone = useMediaQuery('(max-width: 639px)')

  // On a touch screen the keyboard would cover the suggestions, so it waits for a tap.
  useEffect(() => {
    const target = touch ? panel.current : input.current
    target?.focus({ preventScroll: true })
  }, [touch])

  // Start reading at the question, also when the answer is longer than the panel.
  useEffect(() => {
    if (latest.current) log.current?.scrollTo({ top: latest.current.offsetTop - 16 })
  }, [exchanges.length])

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const question = draft.trim()
    if (!question) return
    onAsk(question)
    setDraft('')
  }

  const asked = new Set(exchanges.map((exchange) => exchange.question))
  const next = suggestions.filter((suggestion) => !asked.has(suggestion)).slice(0, exchanges.length > 0 ? 3 : undefined)

  return (
    <motion.div
      ref={panel}
      role="dialog"
      aria-labelledby={titleId}
      tabIndex={-1}
      onKeyDown={(event) => event.key === 'Escape' && onClose()}
      className="pointer-events-auto relative z-10 flex max-h-[min(36rem,calc(100dvh-6rem))] w-full origin-bottom-right flex-col overflow-hidden rounded-[1.75rem] border border-line bg-raised shadow-(--shadow) outline-none sm:w-[25rem]"
      initial={{ opacity: 0, y: 24, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 16, scale: 0.96, transition: { duration: 0.16 } }}
      transition={settle}
    >
      <div className="flex items-start gap-3 py-4 pr-3 pl-5">
        <div className="min-w-0 flex-1">
          <h2 id={titleId} className="text-[1.1875rem] leading-tight tracking-[-0.02em]">
            Ask me
          </h2>
          <p className="mt-1 text-[0.875rem] leading-snug text-ink-2">
            Ready-written answers about my work. No AI, and your question stays in your browser.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="grid size-11 shrink-0 place-items-center rounded-full text-ink-2 transition-colors hover:bg-ink/8 hover:text-ink"
        >
          <X className="size-5" />
        </button>
      </div>

      <div ref={log} className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-4">
        <ol role="log" aria-label="Answers" className="space-y-6">
          {exchanges.map((exchange, n) => (
            <li key={n} ref={n === exchanges.length - 1 ? latest : undefined}>
              <p className="ml-auto w-fit max-w-[85%] rounded-[1.25rem] bg-ink/10 px-4 py-2 [overflow-wrap:anywhere]">
                <span className="sr-only">You asked: </span>
                {exchange.question}
              </p>
              <Reply found={exchange} onFollow={phone ? onLeave : undefined} />
            </li>
          ))}
        </ol>

        {next.length > 0 && (
          <ul aria-label="Questions to try" className={`flex flex-wrap gap-2 ${exchanges.length > 0 ? 'mt-6' : 'mt-1'}`}>
            {next.map((suggestion) => (
              <li key={suggestion}>
                <button
                  type="button"
                  onClick={() => {
                    onAsk(suggestion)
                    // The tapped button is about to go away, so keep focus in the panel.
                    ;(touch ? panel : input).current?.focus({ preventScroll: true })
                  }}
                  className="min-h-11 rounded-full px-4 text-left text-[0.9375rem] text-ink ring-1 ring-line-strong transition-colors ring-inset hover:bg-ink/8"
                >
                  {suggestion}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <form onSubmit={submit} className="flex items-center gap-2 border-t border-line p-3">
        <input
          ref={input}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          maxLength={200}
          enterKeyHint="send"
          autoComplete="off"
          aria-label="Your question"
          placeholder="Ask about my work"
          className="min-h-11 min-w-0 flex-1 rounded-full bg-ink/6 px-4 text-ink placeholder:text-ink-3 focus-visible:outline-offset-0"
        />
        <button
          type="submit"
          aria-label="Ask"
          disabled={!draft.trim()}
          className="grid size-11 shrink-0 place-items-center rounded-full bg-ink text-bg transition-opacity disabled:cursor-default disabled:opacity-35"
        >
          <ArrowUp className="size-5" />
        </button>
      </form>
    </motion.div>
  )
}

function Reply({ found, onFollow }: { found: Found; onFollow?: () => void }) {
  if (found.answers.length === 0) {
    return (
      <div className="mt-3">
        <p>There’s no answer for that here yet. Try other words, or email me and I’ll reply myself.</p>
        <Links links={[{ label: profile.email, href: `mailto:${profile.email}` }]} />
      </div>
    )
  }

  return (
    <div className="mt-3 space-y-4">
      {found.partial && <p className="text-ink-2">I only have an answer for part of that.</p>}
      {found.answers.map((answer) => (
        <div key={answer.id}>
          <p className="flex items-center gap-2 font-semibold">
            {answer.icon && <ToolIcon id={answer.icon} className="size-5 shrink-0" />}
            {answer.title}
          </p>
          <p className="mt-1">{answer.text}</p>
          {answer.links && <Links links={answer.links} onFollow={onFollow} />}
        </div>
      ))}
    </div>
  )
}

function Links({ links, onFollow }: { links: NonNullable<Answer['links']>; onFollow?: () => void }) {
  return (
    <ul className="mt-1 flex flex-wrap gap-x-5">
      {links.map((link) => (
        <li key={link.href} className="min-w-0">
          <a
            href={link.href}
            onClick={link.href.startsWith('#') ? onFollow : undefined}
            className="inline-block py-1.5 text-lit underline decoration-lit/40 underline-offset-4 [overflow-wrap:anywhere] hover:decoration-lit"
          >
            {link.label}
          </a>
        </li>
      ))}
    </ul>
  )
}
