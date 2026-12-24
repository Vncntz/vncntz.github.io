import type { ReactNode } from 'react'

interface CollapseProps {
  open: boolean
  /** "span" is for use inside a button, where a div is not allowed. */
  as?: 'div' | 'span'
  axis?: 'height' | 'width'
  className?: string
  children: ReactNode
}

/**
 * Opens and closes to the size of its content, in CSS.
 *
 * Use this for anything that can change while the page is scrolling. Motion measures
 * `height: 'auto'` by resetting the scroll position, which cancels a smooth scroll
 * half-way, so a menu link would stop before it reached its section.
 */
export function Collapse({ open, as: Tag = 'div', axis = 'height', className = '', children }: CollapseProps) {
  const track =
    axis === 'height'
      ? `transition-[grid-template-rows,opacity] ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`
      : `transition-[grid-template-columns,opacity] ${open ? 'grid-cols-[1fr]' : 'grid-cols-[0fr]'}`

  return (
    <Tag
      inert={!open}
      className={`grid duration-450 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${track} ${open ? 'opacity-100' : 'opacity-0'} ${className}`}
    >
      <Tag className="block min-h-0 min-w-0 overflow-hidden">{children}</Tag>
    </Tag>
  )
}
