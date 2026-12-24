/** The "How I ship" section: every skill, what I use it for, and where. */

export interface Skill {
  /** Also the name of its icon in src/components/ToolIcons.tsx. */
  id: string
  name: string
  /** What I use it for. Keep it to two short sentences. */
  use: string
  /** The job, project or certificate that backs it up. "#name" links to an id on this page. */
  proof?: { label: string; href: string }
  /** The light rests here while the page scrolls. The others light up when picked. */
  stop?: boolean
}

export interface ShippingStage {
  name: string
  /** Adding or removing a skill also changes the pattern in src/lib/lattice.ts. */
  skills: Skill[]
}

const cards = { label: 'See the Cards project at NCS', href: '#ncs' }
const work = { label: 'See my work experience', href: '#experience' }
const fireclay = { label: 'See my work at Fireclay', href: '#fireclay' }
const hris = { label: 'See it in Staffing HRIS', href: '#staffing-hris' }
const recruitment = { label: 'See it in the recruitment system', href: '#recruitment' }
const documents = { label: 'See it in the document system', href: '#documents' }
const certificates = { label: 'See the certificate', href: '#certificates' }
const workflow = { label: 'See how the agents work together', href: '#workflow' }
const thisSite = { label: 'See the code of this site', href: 'https://github.com/Vncntz/vncntz.github.io' }

/** In the order a feature meets them. */
export const stages: ShippingStage[] = [
  {
    name: 'Plan',
    skills: [
      {
        id: 'generative-ai',
        name: 'Generative AI',
        use: 'I match the model to the job: Fable, Opus and Sonnet in Claude, Neon and Hydrogen in Antigravity, Astra in Codex.',
        proof: workflow,
        stop: true,
      },
      {
        id: 'card-management',
        name: 'Card management',
        use: 'Card lock and unlock, PIN set and reset, linking and unlinking.',
        proof: cards,
        stop: true,
      },
      {
        id: 'payments',
        name: 'Payments',
        use: 'Services and scheduled jobs that handle card transactions for GCash.',
        proof: cards,
      },
      {
        id: 'pre-authorization',
        name: 'Pre-authorization',
        use: 'Holding an amount on a card before the final charge.',
        proof: cards,
      },
      {
        id: 'erp',
        name: 'ERP',
        use: 'Modules for a manufacturing client, and a finance portal that works with them.',
        proof: fireclay,
      },
      {
        id: 'inventory',
        name: 'Inventory',
        use: 'A desktop system with QR codes and live production counts. It keeps working offline.',
        proof: fireclay,
      },
      {
        id: 'jira',
        name: 'Jira',
        use: 'Where I pick up and track tickets at work.',
        proof: work,
      },
      {
        id: 'agile',
        name: 'Agile / Scrum',
        use: 'How the Cards team works, with teammates in India and China.',
        proof: cards,
      },
      {
        id: 'sprints',
        name: '2-week sprints',
        use: 'The rhythm the Cards project ships in.',
        proof: cards,
      },
      {
        id: 'sprint-planning',
        name: 'Sprint planning',
        use: 'Agreeing on what fits in the next two weeks before the work starts.',
        proof: cards,
      },
      {
        id: 'stand-ups',
        name: 'Daily stand-ups',
        use: 'A short check-in every day, so nobody stays stuck.',
        proof: cards,
      },
    ],
  },
  {
    name: 'Build',
    skills: [
      {
        id: 'claude',
        name: 'Claude',
        use: 'Builds the plan once it is refined. I use Fable, Opus or Sonnet, depending on the job.',
        proof: hris,
        stop: true,
      },
      {
        id: 'java',
        name: 'Java',
        use: 'My main language. Card operations for GCash at work, and payroll that has to be right to the centavo at home.',
        proof: cards,
      },
      {
        id: 'spring-boot',
        name: 'Spring Boot',
        use: 'REST APIs, scheduled jobs and sign-in. My three agency systems each run on their own and talk over HTTP.',
        proof: recruitment,
        stop: true,
      },
      {
        id: 'vaadin',
        name: 'Vaadin',
        use: 'The screens of all three agency systems, written in Java.',
        proof: documents,
      },
      {
        id: 'kotlin',
        name: 'Kotlin',
        use: 'Mobile apps that scan QR codes and barcodes at the loading bay.',
        proof: fireclay,
      },
      {
        id: 'rest-apis',
        name: 'REST APIs',
        use: 'Card operations that other GCash services can call.',
        proof: cards,
      },
      {
        id: 'microservices',
        name: 'Microservices',
        use: 'Java services that keep local and cloud databases in step.',
        proof: fireclay,
      },
      {
        id: 'system-integration',
        name: 'System integration',
        use: 'An ERP and a desktop scanner that share production transactions in real time.',
        proof: fireclay,
      },
      {
        id: 'electron',
        name: 'Electron',
        use: 'The desktop inventory system, built to work offline.',
        proof: fireclay,
      },
      {
        id: 'javascript',
        name: 'JavaScript',
        use: 'Desktop screens in Electron, and pages like this one.',
        proof: thisSite,
      },
      {
        id: 'nodejs',
        name: 'Node.js',
        use: 'Runs behind Electron, and builds this site.',
        proof: thisSite,
      },
      {
        id: 'html',
        name: 'HTML',
        use: 'The structure of this page.',
        proof: thisSite,
      },
      {
        id: 'css',
        name: 'CSS',
        use: 'Layout, color and light. The card at the top of this page is drawn with it.',
        proof: thisSite,
      },
      {
        id: 'bootstrap',
        name: 'Bootstrap',
        use: 'The screens of my college capstone, an HRIS.',
      },
      {
        id: 'php',
        name: 'PHP',
        use: 'The language of my college capstone, an HRIS.',
      },
      {
        id: 'laravel',
        name: 'Laravel',
        use: 'The framework behind my college capstone, an HRIS.',
      },
      {
        id: 'cursor',
        name: 'Cursor',
        use: 'AI-assisted coding, debugging and code review, every day at work.',
        proof: cards,
      },
      {
        id: 'visual-studio',
        name: 'Visual Studio',
        use: 'Where I write and debug C# for the game.',
        proof: { label: 'See it in Bathala', href: '#bathala' },
      },
      {
        id: 'eclipse',
        name: 'Eclipse',
        use: 'One of the two Java IDEs I know well.',
      },
      {
        id: 'intellij',
        name: 'IntelliJ IDEA',
        use: 'The other Java IDE I know well. It runs my agency systems while I work on them.',
        proof: hris,
      },
      {
        id: 'maven',
        name: 'Maven',
        use: 'Builds and packages my Java projects.',
        proof: hris,
      },
      {
        id: 'npm',
        name: 'npm',
        use: 'Packages and scripts for this site.',
        proof: thisSite,
      },
    ],
  },
  {
    name: 'Store',
    skills: [
      {
        id: 'mysql',
        name: 'MySQL',
        use: 'Each system owns its own database, and every change to a table is a versioned migration.',
        proof: documents,
        stop: true,
      },
      {
        id: 'mongodb',
        name: 'MongoDB',
        use: 'Features and fixes in a hotel management system.',
        proof: fireclay,
      },
      {
        id: 'room',
        name: 'Room',
        use: 'A database inside an Android app, so it works without a connection.',
      },
    ],
  },
  {
    name: 'Check',
    skills: [
      {
        id: 'codex',
        name: 'Codex',
        use: 'Refines my plan before the build, then audits the logic, security and data after it.',
        proof: hris,
        stop: true,
      },
      {
        id: 'antigravity',
        name: 'Antigravity',
        use: 'Audits the screens in a real browser. What it finds goes back to the builder.',
        proof: recruitment,
        stop: true,
      },
      {
        id: 'testing',
        name: 'Testing',
        use: 'Automated tests run before anything merges into my agency systems.',
        proof: recruitment,
      },
      {
        id: 'code-reviews',
        name: 'Code reviews',
        use: 'With people at work, and between agents on my own projects.',
        proof: fireclay,
      },
      {
        id: 'git',
        name: 'Git',
        use: 'One branch per change, reviewed before it merges.',
        proof: hris,
      },
      {
        id: 'gitlab',
        name: 'GitLab',
        use: 'Where I work on shared code with the team at work.',
        proof: work,
      },
      {
        id: 'bitbucket',
        name: 'Bitbucket',
        use: 'Where we reviewed each other’s code at Fireclay.',
        proof: fireclay,
      },
      {
        id: 'postman',
        name: 'Postman',
        use: 'I test every REST API with it.',
      },
    ],
  },
  {
    name: 'Run',
    skills: [
      {
        id: 'google-cloud',
        name: 'Google Cloud',
        use: 'Where we deployed the services I worked on for a manufacturing client.',
        proof: fireclay,
        stop: true,
      },
      {
        id: 'tomcat',
        name: 'Tomcat',
        use: 'Served the applications we deployed at Fireclay.',
        proof: fireclay,
      },
      {
        id: 'cron-jobs',
        name: 'Cron jobs',
        use: 'Scheduled jobs that pull and process all card transactions.',
        proof: cards,
      },
      {
        id: 'aws',
        name: 'AWS',
        use: 'Where I’m certified. AI Practitioner covers machine learning and generative AI on AWS.',
        proof: certificates,
        stop: true,
      },
    ],
  },
]
