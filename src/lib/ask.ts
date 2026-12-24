/** Matches a typed question to an answer that is already written. Runs in the browser, with no AI. */

export interface Answer {
  id: string
  title: string
  /** Words a visitor may use to ask for this. */
  asks: string
  text: string
  links?: { label: string; href: string }[]
  /** An icon from ToolIcons.tsx. */
  icon?: string
}

/** Words that carry no meaning of their own here. */
const filler = new Set(
  'a an and any anything are as at be been can could did do does doing for from had has have i if in into is it its just let like me more much my of on or our please some tell than that the their them then there they to us use used using want was we were what when which will with would you your ever know known many familiar experience experienced kind explain describe give show see about how why should'.split(
    ' ',
  ),
)

const same: Record<string, string> = {
  apis: 'api',
  apps: 'app',
  application: 'app',
  applications: 'app',
  cards: 'card',
  database: 'databases',
  db: 'databases',
  dev: 'developer',
  'e-mail': 'email',
  mail: 'email',
  employer: 'company',
  front: 'frontend',
  back: 'backend',
  games: 'game',
  hiring: 'hire',
  hired: 'hire',
  internship: 'intern',
  job: 'jobs',
  js: 'javascript',
  k8s: 'kubernetes',
  mobiles: 'mobile',
  position: 'jobs',
  postgres: 'postgresql',
  project: 'projects',
  remotely: 'remote',
  resumé: 'resume',
  résumé: 'resume',
  role: 'jobs',
  site: 'website',
  skill: 'skills',
  tests: 'testing',
  test: 'testing',
  tool: 'tools',
}

/** Splits text into plain lower-case words. Keeps names such as "C#" and "Node.js" whole. */
export function words(text: string): string[] {
  const found = text
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/\bfull[ -]stack\b/g, 'fullstack')
    .replace(/\b(front|back)[ -]end\b/g, '$1end')
    .replace(/\bc sharp\b/g, 'c#')
    .match(/[\p{L}\p{N}]+(?:\.js\b)?#?(?:\+\+)?/gu)
  return (found ?? []).map((word) => same[word] ?? word)
}

/** Trims common endings, so "integrations" meets "integration". */
function stem(word: string): string {
  if (word.length < 5 || /[#.+]/.test(word)) return word
  return word.replace(/ies$/, 'y').replace(/(?:ing|ed|es|s)$/, (end) => (word.length - end.length >= 4 ? '' : end))
}

/** True when one letter was added, dropped, changed or swapped. */
export function nearly(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false
  let start = 0
  while (start < a.length && a[start] === b[start]) start++
  const restA = a.slice(start)
  const restB = b.slice(start)
  return (
    restA.slice(1) === restB.slice(1) ||
    restA.slice(1) === restB ||
    restA === restB.slice(1) ||
    (restA[0] === restB[1] && restA[1] === restB[0] && restA.slice(2) === restB.slice(2))
  )
}

export interface Found {
  answers: Answer[]
  /** True when only part of the question was recognised, as in "Do you know Java and Python?" */
  partial: boolean
}

/** Prepares the answers once. The function it returns finds the best matches, or none. */
export function createAsk(answers: Answer[]): (question: string) => Found {
  const entries = answers.map((answer) => {
    const weights = new Map<string, number>()
    const add = (text: string, weight: number) => {
      for (const word of words(text)) {
        const key = stem(word)
        weights.set(key, Math.max(weights.get(key) ?? 0, weight))
      }
    }
    add(answer.text, 0.35)
    add(answer.asks, 0.85)
    add(answer.title, 1)
    const name = words(answer.title).filter((word) => !filler.has(word)).map(stem)
    return { answer, weights, name }
  })

  // A word found in few answers says more than a word found in many.
  const spread = new Map<string, number>()
  for (const { weights } of entries) for (const key of weights.keys()) spread.set(key, (spread.get(key) ?? 0) + 1)
  const value = (key: string) => Math.log(1 + entries.length / (spread.get(key) ?? 0.5))

  const known = [...spread.keys()]
  const correct = (key: string) =>
    spread.has(key) || key.length < 5 ? key : (known.find((other) => other.length > 4 && nearly(key, other)) ?? key)

  return (question) => {
    const all = words(question)
    const meaningful = all.filter((word) => !filler.has(word))
    // "What do you do?" is only filler, so there the filler is what counts.
    const keys = [...new Set((meaningful.length > 0 ? meaningful : all).map((word) => correct(stem(word))))]
    const total = keys.reduce((sum, key) => sum + value(key), 0)
    if (total === 0) return { answers: [], partial: false }

    const scored = entries
      .map(({ answer, weights, name }) => {
        const share = keys.reduce((sum, key) => sum + value(key) * (weights.get(key) ?? 0), 0) / total
        const named = name.length > 0 && name.every((key) => keys.includes(key))
        return { answer, name, named, score: share + (named ? 0.25 : 0) }
      })
      .sort((a, b) => b.score - a.score)

    const best = scored[0]!
    const skills = scored.filter((entry) => entry.named && entry.answer.icon).slice(0, 3)
    // Most of the question has to be covered. If not, only a skill named in full still counts.
    if (best.score < 0.5) {
      const typed = all.map(stem)
      const exact = skills.filter((entry) => entry.name.every((key) => typed.includes(key)))
      return { answers: exact.map((entry) => entry.answer), partial: exact.length > 0 }
    }
    // "Java and Kotlin" names two skills, so it gets both.
    const matches = best.named && best.answer.icon ? skills : [best]
    return {
      answers: matches.map((entry) => entry.answer),
      partial: keys.some((key) => !spread.has(key)),
    }
  }
}
