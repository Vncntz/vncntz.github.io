import { AnimatePresence, LayoutGroup, motion } from 'motion/react'
import { useCallback, useState } from 'react'
import { categories, projects, type Project, type ProjectCategory } from '../data/projects'
import { settle, snappy } from '../lib/motion'
import { ProjectCard } from './ProjectCard'
import { ProjectModal } from './ProjectModal'

type Filter = 'All' | ProjectCategory

const shown = projects.filter((project) => !project.hidden)
const filters: Filter[] = ['All', ...categories.filter((category) => shown.some((p) => p.category === category))]

export function Projects() {
  const [filter, setFilter] = useState<Filter>('All')
  const [filtered, setFiltered] = useState(false)
  const [open, setOpen] = useState<Project | null>(null)
  const close = useCallback(() => setOpen(null), [])
  const visible = shown.filter((project) => filter === 'All' || project.category === filter)

  return (
    <section id="projects" className="scroll-mt-10 py-24 sm:py-36">
      <div className="shell">
        <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-8">
          <h2 className="title-section">Personal projects</h2>
          <FilterBar
            value={filter}
            onChange={(next) => {
              setFilter(next)
              setFiltered(true)
            }}
          />
        </div>

        <LayoutGroup>
          <ul className="mt-12 grid gap-x-6 gap-y-14 sm:mt-16 md:grid-cols-2">
            <AnimatePresence mode="popLayout" initial={false}>
              {visible.map((project, index) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  // An odd count leaves a gap, so the first card takes the full row.
                  wide={index === 0 && visible.length % 2 === 1}
                  settled={filtered}
                  onOpen={() => setOpen(project)}
                />
              ))}
            </AnimatePresence>
          </ul>
        </LayoutGroup>
      </div>

      <AnimatePresence>{open && <ProjectModal key={open.id} project={open} onClose={close} />}</AnimatePresence>
    </section>
  )
}

function FilterBar({ value, onChange }: { value: Filter; onChange: (filter: Filter) => void }) {
  return (
    <div role="group" aria-label="Filter projects" className="flex rounded-full bg-ink/8 p-1">
      {filters.map((filter) => (
        <motion.button
          key={filter}
          type="button"
          aria-pressed={filter === value}
          onClick={() => onChange(filter)}
          whileTap={{ scale: 0.96 }}
          transition={snappy}
          className={`relative min-h-10 rounded-full px-4 text-[0.9375rem] font-medium whitespace-nowrap transition-colors sm:px-5 ${
            filter === value ? 'text-bg' : 'text-ink-2 hover:text-ink'
          }`}
        >
          {filter === value && (
            <motion.span layoutId="filter" transition={settle} className="absolute inset-0 rounded-full bg-ink" />
          )}
          <span className="relative">{filter}</span>
        </motion.button>
      ))}
    </div>
  )
}
