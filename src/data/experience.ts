export interface RoleDetail {
  title: string
  text: string
}

/** A company's logo on a coin that visitors can spin. */
export interface Badge {
  /** Names the coin for screen readers. */
  name: string
  /** An image in public/logos/, or a full URL. */
  logoUrl: string
  /** How much of the coin's width the logo takes, from 0 to 1. */
  logoWidth: number
  background: string
  /** Two short lines on the other side. */
  back: { background: string; lines: [string, string] }
}

export interface Role {
  id: string
  title: string
  company: string
  context?: string
  dates: string
  current?: boolean
  badges: Badge[]
  /** Always visible. */
  summary: string
  /** Shown when the role is opened. */
  details: RoleDetail[]
  stack: string[]
}

const fireclay = (from: string, to: string): Badge => ({
  name: 'Fireclay',
  logoUrl: '/logos/fireclay.webp',
  logoWidth: 0.68,
  background: '#ffffff',
  back: { background: '#005bdc', lines: [from, to] },
})

export const roles: Role[] = [
  {
    id: 'ncs',
    title: 'Java Fullstack Software Engineer',
    company: 'NCS',
    context: 'Deployed to GCash / Mynt, Cards project',
    dates: 'Dec 2025 – Present',
    current: true,
    badges: [
      {
        name: 'NCS',
        logoUrl: '/logos/ncs.webp',
        logoWidth: 0.78,
        background: '#ffffff',
        back: { background: '#00205b', lines: ['Since', 'Dec 2025'] },
      },
      {
        name: 'GCash',
        logoUrl: '/logos/gcash.webp',
        logoWidth: 1,
        background: '#007cff',
        back: { background: '#002cb8', lines: ['Cards', 'project'] },
      },
    ],
    summary:
      'Enterprise backend development in Java and Spring Boot, including multi-service Cards Management System (CMS) migration work for GCash / Mynt.',
    details: [
      {
        title: 'Card operations',
        text: 'Card lock and unlock, PIN set and reset, card linking and unlinking, and pre-authorization.',
      },
      {
        title: 'Service APIs',
        text: 'REST APIs that expose card management operations to other GCash services.',
      },
      {
        title: 'Transaction jobs',
        text: 'Scheduled jobs that pull and process all card transactions.',
      },
      {
        title: 'Delivery',
        text: 'Two-week Agile sprints with teammates in India and China, using AI-assisted coding, debugging and code review every day.',
      },
    ],
    stack: ['Java', 'Spring Boot', 'REST APIs', 'Microservices', 'Cron jobs', 'Cursor'],
  },
  {
    id: 'fireclay',
    title: 'Software Design Engineer',
    company: 'Fireclay Corporation',
    dates: 'Sep 2024 – Dec 2025',
    badges: [fireclay('Sep 2024', 'Dec 2025')],
    summary:
      'ERP modules, a desktop inventory system and Kotlin mobile apps for a manufacturing client, deployed on Google Cloud.',
    details: [
      {
        title: 'Offline-first inventory',
        text: 'Led a desktop inventory system in Electron and MySQL with QR codes, offline-first operation and real-time ice cream production counts from factory machines.',
      },
      {
        title: 'Scanner to ERP',
        text: 'A REST integration between the ERP and a desktop scanner that syncs high-volume production transactions in real time.',
      },
      {
        title: 'Release from the loading bay',
        text: 'Kotlin apps with Google ML Kit for QR and barcode scanning, which moved product release from a PC to a phone where bay space was tight.',
      },
      {
        title: 'Local to cloud sync',
        text: 'Java microservices that keep local MySQL and cloud databases in step over REST APIs.',
      },
      {
        title: 'Finance portal',
        text: 'Accounts payable, vouchers and reporting, designed and built to work with the ERP.',
      },
      {
        title: 'Hotel management system',
        text: 'Features and fixes in Java, Spring Boot and MongoDB. Requirements came straight from the client.',
      },
    ],
    stack: ['Java', 'Spring Boot', 'Kotlin', 'Electron', 'MySQL', 'MongoDB', 'Google Cloud', 'ML Kit', 'Maven', 'Tomcat'],
  },
  {
    id: 'fireclay-intern',
    title: 'Software Development Intern',
    company: 'Fireclay Corporation',
    dates: 'Mar 2024 – Jun 2024',
    badges: [fireclay('Mar 2024', 'Jun 2024')],
    summary: 'An HR portal prototype for employee records and HR workflows.',
    details: [
      {
        title: 'HR portal prototype',
        text: 'Built in Java, Vaadin and MySQL for employee records and HR workflows.',
      },
      {
        title: 'Quality',
        text: 'Tested software, fixed defects and took part in code reviews in Bitbucket.',
      },
    ],
    stack: ['Java', 'Vaadin', 'MySQL', 'Bitbucket'],
  },
]

export interface Credential {
  title: string
  detail: string
  issued: string
  expires: string
  /** A picture of the certificate in public/certificates/. */
  imageUrl: string
  verify: { label: string; href: string }
}

export const credentials: Credential[] = [
  {
    title: 'Claude Certified Developer',
    detail: 'Foundations',
    issued: 'December 2026',
    expires: 'December 2027',
    imageUrl: '/certificates/claude-certified-developer.webp',
    verify: {
      label: 'Verify on Credly',
      href: 'https://www.credly.com/badges/22a21aa1-65e1-4285-b2f6-b2567d4ca6b1',
    },
  },
  {
    title: 'AWS Certified AI Practitioner',
    detail: 'Amazon Web Services',
    issued: 'December 2026',
    expires: 'December 2029',
    imageUrl: '/certificates/aws-certified-ai-practitioner.webp',
    verify: { label: 'Verify with AWS', href: 'https://aws.amazon.com/verification' },
  },
]
