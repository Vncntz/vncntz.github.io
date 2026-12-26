/**
 * Everything in the Projects section comes from this file.
 *
 * To add a video ad:
 *   1. Put the file in  public/videos/   for example  public/videos/bathala.mp4
 *   2. Set              videoUrl: '/videos/bathala.mp4'
 *
 * videoUrl also accepts a direct link to an .mp4, or a YouTube or Vimeo link.
 * While it is empty, the card shows a picture and a "Promo Reel Coming Soon" badge.
 *
 * To add a screenshot, put a 16:9 image in public/screenshots/ and list it under screenshots.
 * The first one is also the card's picture. Only show sample data, never real people.
 */

export type ProjectCategory = 'Enterprise & Web' | 'Indie Games'

export const categories: ProjectCategory[] = ['Enterprise & Web', 'Indie Games']

export interface Screenshot {
  /** An image in public/screenshots/, or a full URL. */
  src: string
  caption: string
}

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
  /** The words on that button, such as a note that it needs a password. "Live site" when left out. */
  liveLabel?: string
  /** An image in public/thumbnails/, or a full URL. Fills the whole card. */
  thumbnailUrl: string
  /** Real screens, shown one at a time when the card is opened. */
  screenshots?: Screenshot[]
  /** Shown after every caption, such as a note that the data is made up. */
  screenshotNote?: string
  videoUrl: string
  /** A short silent clip in public/clips/. The card plays it on hover, so nobody downloads the whole reel there. */
  clipUrl?: string
  /** Built-in animated artwork, used when there is no picture or video. */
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
    status: 'In progress',
    techStack: ['Godot 4', 'C#', '.NET 10'],
    githubUrl: '',
    liveUrl: '',
    thumbnailUrl: '/screenshots/bathala-island.webp',
    screenshots: [
      {
        src: '/screenshots/bathala-island.webp',
        caption: 'Every island grows from a seed, with its own forests, rivers and reef.',
      },
      {
        src: '/screenshots/bathala-camp.webp',
        caption: 'A villager heads home at dusk to a camp they built.',
      },
      {
        src: '/screenshots/bathala-villager.webp',
        caption: 'A villager has their own skills, needs and tools, and decides what to do next.',
      },
      {
        src: '/screenshots/bathala-storm.webp',
        caption: 'Lightning strikes the jungle in a thunderstorm.',
      },
    ],
    videoUrl: '',
    clipUrl: '/clips/bathala.mp4',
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
    screenshots: [
      {
        src: '/screenshots/hris-payroll.webp',
        caption: 'A computed payroll run, from gross to net pay for each worker.',
      },
      {
        src: '/screenshots/hris-attendance.webp',
        caption: 'Attendance for one client site, checked before the cutoff is locked.',
      },
      {
        src: '/screenshots/hris-dashboard.webp',
        caption: 'The dashboard opens on what still needs work today.',
      },
    ],
    screenshotNote: 'All data shown is made up.',
    videoUrl: '/videos/hris.mp4',
    clipUrl: '/clips/hris.mp4',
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
    screenshots: [
      {
        src: '/screenshots/recruitment-pipeline.webp',
        caption: 'The pipeline for one job order, from applied to pre-employment.',
      },
      {
        src: '/screenshots/recruitment-dashboard.webp',
        caption: 'Open job orders, hires this month and where every applicant stands.',
      },
      {
        src: '/screenshots/recruitment-job-orders.webp',
        caption: 'Client requests with seats filled, daily rate and target date.',
      },
    ],
    screenshotNote: 'All data shown is made up.',
    videoUrl: '/videos/recruitment.mp4',
    clipUrl: '/clips/recruitment.mp4',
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
    screenshots: [
      {
        src: '/screenshots/documents-matrix.webp',
        caption: 'Every worker against every required document.',
      },
      {
        src: '/screenshots/documents-dashboard.webp',
        caption: 'What expired, what expires soon and what is still missing.',
      },
      {
        src: '/screenshots/documents-worker.webp',
        caption: 'The checklist for one worker, with the date each document runs out.',
      },
    ],
    screenshotNote: 'All data shown is made up.',
    videoUrl: '/videos/documents.mp4',
    clipUrl: '/clips/documents.mp4',
    artwork: 'vault',
  },
  {
    id: 'agency-website',
    title: 'Manpower Agency Website',
    tagline:
      'A website any manpower agency can make its own. Change the name, logo and colours, and every page follows. People look for work and apply in English or Filipino, and companies ask for staff.',
    category: 'Enterprise & Web',
    status: 'Concept demo',
    techStack: ['TypeScript', 'React', 'Cloudflare Workers', 'D1'],
    githubUrl: '',
    // Opens on one of the made-up agencies.
    liveUrl: 'https://agency-website.vincent-demos.workers.dev/?agency=habi',
    liveLabel: 'Demo (password needed)',
    thumbnailUrl: '',
    screenshots: [
      {
        src: '/screenshots/website-home.webp',
        caption: 'The home page asks one thing first: do you need a job, or do you need staff?',
      },
      {
        src: '/screenshots/website-rebrand.webp',
        caption: 'The same site as another agency, with its own name, colours, shapes and photos.',
      },
      {
        src: '/screenshots/website-jobs.webp',
        caption: 'Job search by the work you do or the place you can travel to.',
      },
      {
        src: '/screenshots/website-id.webp',
        caption: 'A company ID turns in 3D as you scroll through the steps to a first day.',
      },
    ],
    screenshotNote: 'The agencies and jobs are made up, and the photos are samples.',
    videoUrl: '/videos/website.mp4',
    clipUrl: '/clips/website.mp4',
    artwork: 'window',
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
