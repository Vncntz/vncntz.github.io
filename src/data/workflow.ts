export type LineTone = 'plain' | 'heading' | 'dim' | 'added'

export interface FileLine {
  text: string
  tone?: LineTone
  /** Short label at the end of the line, such as the acceptance rule it covers. */
  tag?: string
}

export interface AuditCheck {
  label: string
  by: string
}

export interface Stage {
  id: string
  /** Who does the work at this stage. */
  tool: string
  /** The models used there. Family names only, so a new version does not date the page. */
  models?: string
  title: string
  body: string
  /** What has to be true before the next stage starts. */
  gate: string
  file: string
  lines?: FileLine[]
  audit?: {
    checks: AuditCheck[]
    finding: string
    steps: string[]
  }
}

/** The change that travels through all four stages below. */
export const example = 'One rule, start to finish: a worker can’t be deployed to two clients at once.'

const file = (source: string): FileLine[] =>
  source.split('\n').map((raw) => {
    if (raw.startsWith('#')) return { text: raw, tone: 'heading' }
    if (raw.startsWith('+')) {
      const [text, tag] = raw.slice(1).split(' @')
      return { text: text ?? '', tone: 'added', tag }
    }
    if (raw.startsWith('~')) return { text: raw.slice(1), tone: 'dim' }
    return { text: raw }
  })

/*
 * Line prefixes: "#" heading, "+" added line, "~" quieter line, " @A1" tag.
 * Keep lines under 40 characters so they fit on a phone.
 */
export const stages: Stage[] = [
  {
    id: 'govern',
    tool: 'All agents',
    title: 'Repository governance',
    body: 'Every agent reads the same AGENTS.md before it does anything: what it may touch, which conventions hold, and which checks have to pass.',
    gate: 'The rules live in the repository, not in a prompt.',
    file: 'AGENTS.md',
    lines: file(`# AGENTS.md

## Boundaries
- Stay inside the module in the plan
- Never edit a shipped migration

## Checks
- ./mvnw verify passes before review
- Every acceptance rule has a test

## Roles
- Builders never approve their own code`),
  },
  {
    id: 'plan',
    tool: 'Me, then Codex',
    models: 'GPT Astra',
    title: 'Plan and refine',
    body: 'I write the plan. Codex reads it against the code, looks for gaps and turns it into acceptance rules that can be tested.',
    gate: 'I approve the refined plan before any code is written.',
    file: 'plans/one-deployment-at-a-time.md',
    lines: file(`# One deployment at a time

## My plan
A worker can't be deployed to two
clients on the same date.

## Refined by Codex
~DeploymentService.java
~DeploymentRepository.java
+Overlapping dates are rejected @A1
+Back-to-back dates are allowed @A2
+The error names the client @A3`),
  },
  {
    id: 'build',
    tool: 'Claude',
    models: 'Fable, Opus and Sonnet',
    title: 'Plan to code',
    body: 'Claude builds the refined plan and nothing else. Each acceptance rule becomes a test, so the result is judged against the plan.',
    gate: 'The build is green and every rule has a test.',
    file: 'DeploymentService.java',
    lines: file(`~@Transactional
~public Deployment assign(Assignment a) {
+  deployments.findOverlap(
+      a.workerId(), a.start(), a.end())
+    .ifPresent(other -> {
+      throw new OverlapException(
+          other.client());
+    });
~  return deployments.save(a.toEntity());
~}

+rejectsOverlappingDates() @A1
+allowsBackToBackDates() @A2
+errorNamesTheOtherClient() @A3`),
  },
  {
    id: 'audit',
    tool: 'Antigravity and Codex',
    models: 'Gemini Neon and Hydrogen, GPT Astra',
    title: 'Independent audit',
    body: 'Antigravity checks the screens in a real browser. Codex checks the logic, security and data. What they find goes back to Claude.',
    gate: 'No open findings. Then I review and merge.',
    file: 'Audit report',
    audit: {
      checks: [
        { label: 'The error fits and reads well on a phone', by: 'Antigravity' },
        { label: 'A1 to A3 each have a passing test', by: 'Codex' },
        { label: 'No shipped migration was edited', by: 'Codex' },
      ],
      finding: 'If two coordinators save at the same moment, both pass the overlap check.',
      steps: ['Sent back to Claude', 'Worker row is now locked first', 'Audited again, clear'],
    },
  },
]
