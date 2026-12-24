import { ArrowUpRight } from 'lucide-react'
import type { Project } from '../data/projects'
import { GitHubIcon } from './BrandIcons'

const style = 'button button-quiet min-h-9 px-4 text-[0.9375rem]'

/** Buttons appear only for the links that are filled in. */
export function ProjectLinks({ project }: { project: Project }) {
  return (
    <>
      {project.githubUrl && (
        <a href={project.githubUrl} className={style} aria-label={`${project.title} on GitHub`}>
          <GitHubIcon className="size-4" />
          Code
        </a>
      )}
      {project.liveUrl && (
        <a href={project.liveUrl} className={style} aria-label={`${project.title}, live site`}>
          Live site
          <ArrowUpRight className="size-4" />
        </a>
      )}
    </>
  )
}
