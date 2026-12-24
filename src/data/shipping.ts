/** The "How I ship" section: which tool does what, and where it was used. */

export interface Tool {
  /** Also the name of its mark in src/components/ToolIcons.tsx. */
  id: string
  name: string
  stage: string
  /** What I use it for. Keep it to two short sentences. */
  use: string
  /** The job, project or certificate that backs it up. Links to an id on this page. */
  proof: { label: string; href: string }
}

export const stages = ['Plan', 'Build', 'Store', 'Run']

/** In the order a feature meets them. */
export const tools: Tool[] = [
  {
    id: 'claude',
    name: 'Claude',
    stage: 'Plan',
    use: 'Turns a request into a spec and small tickets. I approve them before any code is written.',
    proof: { label: 'See it in Staffing HRIS', href: '#staffing-hris' },
  },
  {
    id: 'java',
    name: 'Java',
    stage: 'Build',
    use: 'My main language. Card operations for GCash at work, and payroll that has to be right to the centavo at home.',
    proof: { label: 'See the Cards project at NCS', href: '#ncs' },
  },
  {
    id: 'spring-boot',
    name: 'Spring Boot',
    stage: 'Build',
    use: 'REST APIs, scheduled jobs and sign-in. My three agency systems each run on their own and talk over HTTP.',
    proof: { label: 'See it in the recruitment system', href: '#recruitment' },
  },
  {
    id: 'visual-studio',
    name: 'Visual Studio',
    stage: 'Build',
    use: 'Where I write and debug C# for the game.',
    proof: { label: 'See it in Bathala', href: '#bathala' },
  },
  {
    id: 'codex',
    name: 'Codex',
    stage: 'Build',
    use: 'A second agent on the code. It checks payroll math, security and migrations before a branch can merge.',
    proof: { label: 'See it in Staffing HRIS', href: '#staffing-hris' },
  },
  {
    id: 'antigravity',
    name: 'Antigravity',
    stage: 'Build',
    use: 'Works on screens in its own branch, and checks how they look in a real browser.',
    proof: { label: 'See it in the recruitment system', href: '#recruitment' },
  },
  {
    id: 'mysql',
    name: 'MySQL',
    stage: 'Store',
    use: 'Each system owns its own database, and every change to a table is a versioned migration.',
    proof: { label: 'See it in the document system', href: '#documents' },
  },
  {
    id: 'google-cloud',
    name: 'Google Cloud',
    stage: 'Run',
    use: 'Where we deployed the services I worked on for a manufacturing client.',
    proof: { label: 'See my work at Fireclay', href: '#fireclay' },
  },
  {
    id: 'aws',
    name: 'AWS',
    stage: 'Run',
    use: 'Where I’m certified. AI Practitioner covers machine learning and generative AI on AWS.',
    proof: { label: 'See the certificate', href: '#experience' },
  },
]
