export interface RoleDetail {
  title: string
  text: string
}

export interface Role {
  id: string
  title: string
  company: string
  context?: string
  dates: string
  current?: boolean
  /** Always visible. */
  summary: string
  /** Shown when the role is opened. */
  details: RoleDetail[]
  stack: string[]
}

export const roles: Role[] = [
  {
    id: 'ncs',
    title: 'Java Fullstack Software Engineer',
    company: 'NCS',
    context: 'Deployed to GCash / Mynt, Cards project',
    dates: 'Dec 2025 – Present',
    current: true,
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

export const credentials = [
  { title: 'Claude Certified Developer', detail: 'Foundations' },
  { title: 'AWS Certified AI Practitioner', detail: 'Amazon Web Services' },
]
