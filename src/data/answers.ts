/**
 * What the "Ask" panel can say. Nothing here is generated: a question is matched to one of these.
 *
 * Jobs, skills, projects and certificates are read from the other data files, so they stay in
 * step with the page. Only add an answer that is true and fine for anyone to read.
 */
import type { Answer } from '../lib/ask.ts'
import { events } from './community.ts'
import { credentials, roles } from './experience.ts'
import { offers } from './offers.ts'
import { profile } from './profile.ts'
import { projects } from './projects.ts'
import { groups } from './shipping.ts'

const list = (items: string[]) =>
  items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`

const email = { label: profile.email, href: `mailto:${profile.email}` }
const linkedIn = { label: 'LinkedIn', href: profile.linkedin }
const shown = projects.filter((project) => !project.hidden)
const [current] = roles

const withReel = shown.filter((project) => project.videoUrl)
const reels =
  withReel.length === 0
    ? 'Promo videos are still to come.'
    : `Promo ${withReel.length > 1 ? 'videos' : 'video'} so far: ${list(withReel.map((project) => project.title))}.`

/** A group's name on the page is one short word. Here it needs a clearer title. */
const groupTitles: Record<string, string> = {
  Plan: 'Planning',
  Business: 'Business areas',
  AI: 'AI tools',
  Screens: 'Frontend',
  Data: 'Databases',
  Tools: 'Editors and build tools',
  Check: 'Testing and version control',
  Run: 'Cloud and deployment',
}

/** Other words people use for the same thing. */
const groupAsks: Record<string, string> = {
  Plan: 'planning process project management',
  Business: 'domain industry fintech banking finance',
  AI: 'ai tools agents assistants',
  Backend: 'backend server side languages frameworks',
  Screens: 'frontend screens ui interface languages frameworks design',
  Data: 'databases sql nosql storage data',
  Tools: 'ide editor editors tools',
  Check: 'quality testing review check',
  Run: 'cloud devops deploy deployment hosting server',
}
const skillAsks: Record<string, string> = {
  'spring-boot': 'spring springboot',
  'rest-apis': 'rest api restful endpoint',
  'google-cloud': 'gcp google cloud platform',
  aws: 'amazon web services',
  javascript: 'js',
  nodejs: 'node',
  intellij: 'intellij jetbrains',
  'visual-studio': 'csharp c# dotnet .net',
  'card-management': 'cards card cms',
  payments: 'payment transactions fintech',
  testing: 'tests unit automated qa',
  microservices: 'microservice architecture',
  'cron-jobs': 'cron scheduled scheduler batch',
  agile: 'scrum',
  git: 'version control branches',
  mongodb: 'mongo nosql',
  room: 'sqlite',
}
const projectAsks: Record<string, string> = {
  bathala: 'game games godot pixel gamedev indie csharp c# make',
  'staffing-hris': 'hris hr human resource staffing manpower payroll',
  recruitment: 'rms recruitment applicants hiring pipeline',
  documents: 'dms document documents vault encrypted expiry',
  'agency-website': 'agency website brand branding cloudflare workers job search apply landing',
}

const written: Answer[] = [
  {
    id: 'hello',
    title: 'Hello',
    asks: 'hi hello hey good morning afternoon evening kumusta',
    text: 'Hi. Ask about my jobs, my projects, how I build with AI, or a tool you need someone to know.',
  },
  {
    id: 'thanks',
    title: 'Thanks',
    asks: 'thanks thank you salamat great cool nice bye',
    text: 'You’re welcome. If you want to talk about a project, email me.',
    links: [email],
  },
  {
    id: 'who',
    title: profile.name,
    asks: 'who are you about yourself introduce name paul vincent background summary what do you do',
    text: `I’m ${profile.name}, a software engineer. ${profile.intro}`,
    links: [{ label: 'See my experience', href: '#experience' }],
  },
  {
    id: 'experience',
    title: 'Experience',
    asks: 'work experience years long history career employment jobs previous past companies worked',
    text: `I’ve been a software engineer since September 2024, after an internship earlier that year. ${roles
      .map((role) => `${role.company}: ${role.title}, ${role.dates}.`)
      .join(' ')}`,
    links: [{ label: 'See my experience', href: '#experience' }],
  },
  {
    id: 'current-job',
    title: 'What I do now',
    asks: 'current job now today day job present company employer where do you work gcash mynt employed',
    text: `I work at ${current!.company} as a ${current!.title}. ${current!.context}. ${current!.summary}`,
    links: [{ label: 'See the Cards project', href: '#ncs' }],
  },
  {
    id: 'skills',
    title: 'Skills',
    asks: 'skills tools tech stack technology technologies programming languages good at strengths strongest best know',
    text: `Java and Spring Boot are what I use most. The page lists ${groups.reduce((sum, { skills }) => sum + skills.length, 0)} skills in ${groups.length} groups, with what I use each one for.`,
    links: [{ label: 'See how I ship', href: '#shipping' }],
  },
  {
    id: 'fullstack',
    title: 'Backend and frontend',
    asks: 'fullstack full stack backend frontend both web developer',
    text: 'Both, and backend is my day job. At work I build Java and Spring Boot services for cards. On my own projects I also build the screens, in Vaadin, and this site in React.',
    links: [{ label: 'See how I ship', href: '#shipping' }],
  },
  {
    id: 'mobile',
    title: 'Mobile apps',
    asks: 'mobile android ios phone app apps',
    text: 'Yes, for Android. At Fireclay I built Kotlin apps that scan QR codes and barcodes, so products could be released from a phone at the loading bay.',
    links: [{ label: 'See my work at Fireclay', href: '#fireclay' }],
  },
  {
    id: 'ai-workflow',
    title: 'How I build with AI',
    asks: 'ai workflow agents build using artificial intelligence process use llm assisted vibe coding how',
    text: 'I write the plan. Codex refines it, Claude builds it, then Antigravity checks the screens and Codex checks the logic. No agent approves its own work, and I review before anything merges.',
    links: [{ label: 'See the workflow', href: '#workflow' }],
  },
  {
    id: 'ai-models',
    title: 'Models I use',
    asks: 'which models model fable opus sonnet neon hydrogen astra gemini gpt anthropic openai google',
    text: 'Fable, Opus and Sonnet in Claude. Neon and Hydrogen in Antigravity. Astra in Codex. I pick the model that fits the task.',
    links: [{ label: 'See the workflow', href: '#workflow' }],
  },
  {
    id: 'ai-trust',
    title: 'Checking the AI',
    asks: 'does ai write all your code trust quality mistakes wrong review safe secure security hallucinate bugs approve',
    text: 'I approve the plan before any code is written, every rule in it gets a test, and a different agent audits the result. What it finds goes back to be fixed. Then I review and merge.',
    links: [{ label: 'See the workflow', href: '#workflow' }],
  },
  {
    id: 'projects',
    title: 'Projects',
    asks: 'projects portfolio personal side built made own show samples examples apps',
    text: `${shown.length} personal projects: ${list(shown.map((project) => project.title))}.`,
    links: [{ label: 'See the projects', href: '#projects' }],
  },
  {
    id: 'demo',
    title: 'Seeing the projects',
    asks: 'demo video videos watch screenshots pictures try play reel trailer',
    text: `Open a project to see its screens. ${reels}`,
    links: [{ label: 'See the projects', href: '#projects' }],
  },
  {
    id: 'agency-systems',
    title: 'How the agency systems fit together',
    asks: 'three agency systems connect together difference between hris rms dms integrate manpower staffing',
    text: 'Each one runs on its own and they talk over HTTP. Recruitment follows a worker up to the hire, the HRIS takes over from there with attendance and payroll, and the document system watches what each worker still needs.',
    links: [{ label: 'See the projects', href: '#staffing-hris' }],
  },
  {
    id: 'payroll',
    title: 'Payroll',
    asks: 'payroll computation attendance timekeeping dtr government deductions',
    text: 'My staffing HRIS turns attendance into payroll for each client site, and the amounts have to be right to the centavo. It is in progress, and the screenshots here show made-up data.',
    links: [{ label: 'See the HRIS', href: '#staffing-hris' }],
  },
  {
    id: 'source-code',
    title: 'Source code',
    asks: 'source code repository repo github open source private see link',
    text: 'The code of my personal projects is private for now. The code of this site is public.',
    links: [{ label: 'This site on GitHub', href: 'https://github.com/Vncntz/vncntz.github.io' }],
  },
  {
    id: 'certificates',
    title: 'Certificates',
    asks: 'certificates certificate certified certification certifications credentials badge qualified verify expire expiry issued',
    text: `Two: ${credentials.map(({ title, issued, expires }) => `${title}, issued ${issued} and valid until ${expires}`).join('; ')}.`,
    links: credentials.map(({ verify }) => verify),
  },
  {
    id: 'education',
    title: 'College',
    asks: 'education college school university degree study studied graduate capstone thesis course',
    text: 'My college capstone was an HRIS, built with PHP, Laravel and Bootstrap. For anything else about my studies, email me.',
    links: [email],
  },
  {
    id: 'community',
    title: 'Community',
    asks: 'community event events gdg devfest google developer group meetup conference facilitator volunteer speaker talk codelab workshop join attend extended io i/o',
    text: events
      .map(({ role, title, host, place, date }) => {
        const where = [host, place, title.includes(date) ? '' : date].filter(Boolean).join(', ')
        return `${role} at ${title}${where ? ` (${where})` : ''}.`
      })
      .join(' '),
    links: [{ label: 'See the events', href: '#community' }],
  },
  {
    id: 'team',
    title: 'Working in a team',
    asks: 'client clients team teamwork collaborate colleagues communication india china agile methodology',
    text: 'On the Cards project I work in two-week sprints with teammates in India and China, with a short stand-up every day. At Fireclay, some requirements came to me straight from the client.',
    links: [{ label: 'See my experience', href: '#experience' }],
  },
  {
    id: 'contact',
    title: 'Contact',
    asks: 'contact email reach message talk linkedin touch call meet connect',
    text: 'Email is best. I’m also on LinkedIn.',
    links: [email, linkedIn],
  },
  {
    id: 'hire',
    title: 'Working with me',
    asks: 'hire hiring available availability freelance contract job open opportunities recruit start notice looking remote onsite relocate fulltime parttime visa make website',
    text: 'Email me what you’re building and when you need it, and I’ll tell you if I can take it on. My availability isn’t listed here.',
    links: [email, linkedIn],
  },
  {
    id: 'offers',
    title: 'What I can offer',
    asks: 'offer offers offering service services provide help business company upgrade migrate build system website enterprise pos point sale erp shop store',
    text: `${list(offers.map(({ title }) => title))}. Email me what you need, and I’ll send a quote.`,
    links: [{ label: 'See what I can offer', href: '#offers' }, email],
  },
  {
    id: 'rates',
    title: 'Rates',
    asks: 'rate rates price pricing cost charge fee budget much salary expectation expected quote',
    text: 'I don’t list rates here, because it depends on the work. Email me what you need.',
    links: [email],
  },
  {
    id: 'private',
    title: 'Personal details',
    asks: 'phone number address live location located based age old birthday married where from',
    text: 'I keep that off this page. Email me if you need it for work.',
    links: [email],
  },
  {
    id: 'cv',
    title: 'CV',
    asks: 'cv resume curriculum vitae download pdf',
    text: 'There’s no CV to download here, but this page covers the same ground. Email me if you need a copy.',
    links: [email, linkedIn],
  },
  {
    id: 'this-site',
    title: 'This site',
    asks: 'this site website page portfolio made built react typescript tailwind vite hosted animation',
    text: 'React, TypeScript, Tailwind CSS and Motion, hosted on GitHub Pages. The capiz shell windows are drawn in code.',
    links: [{ label: 'See the code', href: 'https://github.com/Vncntz/vncntz.github.io' }],
  },
  {
    id: 'this-chat',
    title: 'This chat',
    asks: 'chat chatbot bot are you real robot ai human how does this work rag privacy store',
    text: 'No AI is answering. A small search in your browser matches your question to an answer that is already written. What you type is never sent anywhere.',
  },
]

const fromRoles: Answer[] = roles.flatMap((role) => [
  {
    id: `role-${role.id}`,
    title: `${role.title}, ${role.company}`,
    asks: `${role.company} ${role.context ?? ''} ${role.stack.join(' ')}`,
    text: `${role.dates}. ${role.summary}`,
    links: [{ label: 'See this job', href: `#${role.id}` }],
  },
  ...role.details.map((detail, n) => ({
    id: `role-${role.id}-${n}`,
    title: detail.title,
    asks: role.company,
    text: detail.text,
    links: [{ label: `See my work at ${role.company.split(' ')[0]}`, href: `#${role.id}` }],
  })),
])

const fromGroups: Answer[] = groups.flatMap((group) => [
  {
    id: `group-${group.name.toLowerCase()}`,
    title: groupTitles[group.name] ?? group.name,
    asks: `${group.name} ${groupAsks[group.name] ?? ''}`,
    text: `${list(group.skills.map((skill) => skill.name))}.`,
    links: [{ label: 'See how I ship', href: '#shipping' }],
  },
  ...group.skills.map((skill) => ({
    id: skill.id,
    title: skill.name,
    icon: skill.id,
    asks: skillAsks[skill.id] ?? '',
    text: skill.use,
    links: skill.proof && [skill.proof],
  })),
])

const fromProjects: Answer[] = shown.map((project) => ({
  id: `project-${project.id}`,
  title: project.title,
  asks: `${project.techStack.join(' ')} ${projectAsks[project.id] ?? ''}`,
  text: `${project.tagline}${project.status ? ` ${project.status}.` : ''} Built with ${list(project.techStack)}.`,
  links: [{ label: 'See the project', href: `#${project.id}` }],
}))

export const answers: Answer[] = [...written, ...fromProjects, ...fromGroups, ...fromRoles]

/** Shown before the first question, and after an answer when they were not asked yet. */
export const suggestions = [
  'What do you do now?',
  'What can you offer?',
  'How do you build with AI?',
  'Which projects are your own?',
  'Do you know Spring Boot?',
  'Are you certified?',
  'How can I reach you?',
]
