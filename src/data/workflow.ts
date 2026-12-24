export type LineTone = 'plain' | 'heading' | 'dim' | 'added'

export interface FileLine {
  text: string
  tone?: LineTone
  /** Short label at the end of the line, such as the acceptance rule it covers. */
  tag?: string
}

export interface AuditCheck {
  label: string
}

export interface Stage {
  id: string
  /** Who does the work at this stage. */
  tool: string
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
- Stay inside the module in the spec
- Never edit a shipped migration

## Checks
- ./mvnw verify passes before review
- Every acceptance rule has a test

## Roles
- Builders never approve their own code`),
  },
  {
    id: 'spec',
    tool: 'Claude',
    title: 'Context and spec',
    body: 'Claude gets only the files and rules that matter for this change, then turns the request into a spec whose acceptance rules can be tested.',
    gate: 'I approve the spec before any code is written.',
    file: 'specs/one-deployment-at-a-time.md',
    lines: file(`# One deployment at a time

## Context
~DeploymentService.java
~DeploymentRepository.java

## Rule
A worker can't be deployed to two
clients on the same date.

## Acceptance
A1  Overlapping dates are rejected
A2  Back-to-back dates are allowed
A3  The error names the other client`),
  },
  {
    id: 'build',
    tool: 'Codex',
    title: 'Spec to code',
    body: 'Codex builds the approved spec and nothing else. Each acceptance rule becomes a test, so the result is judged against the spec.',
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
    tool: 'Google Antigravity',
    title: 'Independent audit',
    body: 'A separate agent that never saw the build conversation checks the change against the spec. Anything it finds goes back to the builder.',
    gate: 'No open findings. Then I review and merge.',
    file: 'Audit report',
    audit: {
      checks: [
        { label: 'A1 to A3 each have a passing test' },
        { label: 'Only the deployment module changed' },
        { label: 'No shipped migration was edited' },
      ],
      finding: 'If two coordinators save at the same moment, both pass the overlap check.',
      steps: ['Sent back to Codex', 'Worker row is now locked first', 'Audited again, clear'],
    },
  },
]
