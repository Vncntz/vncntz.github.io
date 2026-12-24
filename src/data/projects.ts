/**
 * Everything in the Projects section comes from this file.
 *
 * To add a video ad:
 *   1. Put the file in  public/videos/   for example  public/videos/bathala.mp4
 *   2. Set              videoUrl: '/videos/bathala.mp4'
 *
 * videoUrl also accepts a direct link to an .mp4, or a YouTube or Vimeo link.
 * While it is empty, the card shows its artwork and a "Promo Reel Coming Soon" badge.
 */

export type ProjectCategory = 'Enterprise & Web' | 'Indie Games'

export const categories: ProjectCategory[] = ['Enterprise & Web', 'Indie Games']

export interface Project {
  id: string
  title: string
  tagline: string
  category: ProjectCategory
  /** A short note under the title, such as "In progress". Leave it out when finished. */
  status?: string
  techStack: string[]
  /** Leave empty to hide the button, for example while the repository is private. */
  githubUrl: string
  liveUrl: string
  /** An image in public/thumbnails/, or a full URL. Replaces the built-in artwork. */
  thumbnailUrl: string
  videoUrl: string
  /** Built-in animated artwork, used when there is no thumbnail or video. */
  artwork: 'archipelago' | 'modules' | 'pipeline' | 'vault' | 'window'
  /** Set to true to take a card off the site without deleting it. */
  hidden?: boolean
}

export const projects: Project[] = [
  {
    id: 'bathala',
    title: 'Bathala: Age of Datus',
    tagline:
      'A solo-dev 2D pixel-art god game and colony sim, seen from above and inspired by pre-colonial Philippine folklore.',
    category: 'Indie Games',
    techStack: ['Godot 4', 'C#', '.NET 10'],
    githubUrl: '',
    liveUrl: '',
    thumbnailUrl: '',
    videoUrl: '',
    artwork: 'archipelago',
  },
  {
    id: 'staffing-hris',
    title: 'Modular Staffing HRIS',
    tagline: 'A fullstack human resource information system built for manpower and staffing agencies.',
    category: 'Enterprise & Web',
    status: 'In progress',
    techStack: ['Java 25', 'Spring Boot', 'Vaadin', 'MySQL'],
    githubUrl: '',
    liveUrl: '',
    thumbnailUrl: '',
    videoUrl: '',
    artwork: 'modules',
  },
  {
    id: 'recruitment',
    title: 'Recruitment Management System',
    tagline:
      'Follows a worker from job order to interview, offer and requirements, then hands the hire to the HRIS so nobody types it twice.',
    category: 'Enterprise & Web',
    status: 'In progress',
    techStack: ['Java 25', 'Spring Boot', 'Vaadin', 'MySQL'],
    githubUrl: '',
    liveUrl: '',
    thumbnailUrl: '',
    videoUrl: '',
    artwork: 'pipeline',
  },
  {
    id: 'documents',
    title: 'Document Monitoring System',
    tagline:
      'An encrypted vault for clearances, medicals and contracts. It knows what each worker still needs and warns before a document expires.',
    category: 'Enterprise & Web',
    status: 'In progress',
    techStack: ['Java 25', 'Spring Boot', 'Vaadin', 'MySQL'],
    githubUrl: '',
    liveUrl: '',
    thumbnailUrl: '',
    videoUrl: '',
    artwork: 'vault',
  },
  // Template: copy this block for a new project, and set hidden to false to show it.
  {
    id: 'next-build',
    title: 'Next build',
    tagline: 'This space is held for the next project.',
    category: 'Enterprise & Web',
    techStack: [],
    githubUrl: '',
    liveUrl: '',
    thumbnailUrl: '',
    videoUrl: '',
    artwork: 'window',
    hidden: true,
  },
]
