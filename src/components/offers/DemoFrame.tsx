import type { ReactNode } from 'react'

/** What every example receives. */
export interface DemoProps {
  company: string
  /** True while the example is open and on screen. The first time, it plays one step by itself. */
  live: boolean
}

interface DemoFrameProps {
  title: string
  /** Sits at the right of the title bar. */
  aside?: ReactNode
  /** One line under the example that says what to do, or what just happened. */
  hint: string
  children: ReactNode
}

/** The window every example sits in. */
export function DemoFrame({ title, aside, hint, children }: DemoFrameProps) {
  return (
    <div className="flex size-full flex-col">
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl bg-bg shadow-[inset_0_0_0_1px_var(--line)]">
        <div className="flex h-11 shrink-0 items-center justify-between gap-4 border-b border-line pr-2 pl-4 text-[0.8125rem]">
          <span className="truncate font-medium text-ink-2">{title}</span>
          {aside}
        </div>
        <div className="relative min-h-0 flex-1">{children}</div>
      </div>
      <p className="flex h-11 shrink-0 items-end px-1.5 text-[0.9375rem] leading-tight text-lit sm:px-2" role="status">
        {hint}
      </p>
    </div>
  )
}
