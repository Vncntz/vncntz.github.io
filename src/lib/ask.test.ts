import assert from 'node:assert/strict'
import { test } from 'node:test'
import { answers, suggestions } from '../data/answers.ts'
import { createAsk, nearly, words } from './ask.ts'

const ask = createAsk(answers)
const ids = (question: string) => ask(question).answers.map((answer) => answer.id)

const expected: Record<string, string> = {
  hello: 'hello',
  'Who are you?': 'who',
  'Tell me about yourself': 'who',
  'What do you do?': 'current-job',
  'What do you do now?': 'current-job',
  'Where do you work?': 'current-job',
  'What is your current job?': 'current-job',
  'Do you work at GCash?': 'current-job',
  'How many years of experience do you have?': 'experience',
  'Which companies have you worked for?': 'experience',
  'What are your skills?': 'skills',
  'What is your tech stack?': 'skills',
  'Which programming languages do you know?': 'skills',
  'Are you a full stack developer?': 'fullstack',
  'Can you do frontend and backend?': 'fullstack',
  'Can you build a mobile app?': 'mobile',
  'Do you do Android?': 'mobile',
  'How do you build with AI?': 'ai-workflow',
  'How do you use AI?': 'ai-workflow',
  'What is your AI workflow?': 'ai-workflow',
  'Which AI models do you use?': 'ai-models',
  'Does AI write all your code?': 'ai-trust',
  'Which projects are your own?': 'projects',
  'Show me your projects': 'projects',
  'Tell me about your game': 'project-bathala',
  'What is Bathala?': 'project-bathala',
  'What is the HRIS?': 'project-staffing-hris',
  'Tell me about the recruitment system': 'project-recruitment',
  'What does the document monitoring system do?': 'project-documents',
  'Tell me about the agency website': 'project-agency-website',
  'How do the three systems connect?': 'agency-systems',
  'Can I see the source code?': 'source-code',
  'Are you certified?': 'certificates',
  'Do you have certifications?': 'certificates',
  'Were you at DevFest?': 'community',
  'Do you join community events?': 'community',
  'Did you facilitate a GDG event?': 'community',
  'Did you go to Google I/O Extended?': 'community',
  'Where did you study?': 'education',
  'What was your capstone?': 'education',
  'How can I reach you?': 'contact',
  'How do I contact you?': 'contact',
  'What is your email?': 'contact',
  'Are you available for freelance work?': 'hire',
  'Can I hire you?': 'hire',
  'What can you offer?': 'offers',
  'What services do you offer?': 'offers',
  'Can you help my business?': 'offers',
  'Can you build a POS system?': 'offers',
  'Do you build enterprise systems?': 'offers',
  'How much do you charge?': 'rates',
  'What is your phone number?': 'private',
  'Where do you live?': 'private',
  'Can I download your CV?': 'cv',
  'How was this website made?': 'this-site',
  'Is this a chatbot?': 'this-chat',
  'Are you a robot?': 'this-chat',
  'Do you know Spring Boot?': 'spring-boot',
  'Do you know spring?': 'spring-boot',
  'java?': 'java',
  'Have you used MongoDB?': 'mongodb',
  'What do you use Codex for?': 'codex',
  'Do you use Claude?': 'claude',
  'Experience with REST APIs?': 'rest-apis',
  'Do you know Google Cloud?': 'google-cloud',
  'Do you have AWS experience?': 'aws',
  'Which databases do you use?': 'group-data',
  'What did you do at Fireclay?': 'role-fireclay',
  'Tell me about your internship': 'role-fireclay-intern',
  'Do you know javscript?': 'javascript',
  'do you know kotlen': 'kotlin',
  'What AI tools do you use?': 'group-ai',
  'Do you work remotely?': 'hire',
  'What salary do you expect?': 'rates',
  'Why should I hire you?': 'hire',
  'Can you make me a website?': 'hire',
  'How did you make this website?': 'this-site',
  'Have you worked with clients?': 'team',
  'Can I see a demo?': 'demo',
  'What games do you make?': 'project-bathala',
  'Which cloud do you use?': 'group-run',
  'When do your certificates expire?': 'certificates',
  'How old are you?': 'private',
  'thank you': 'thanks',
}

test('common questions reach the right answer', () => {
  const wrong = Object.entries(expected).flatMap(([question, id]) => {
    const found = ids(question)
    return found[0] === id ? [] : [`${question} -> ${found.join(', ') || 'nothing'}, not ${id}`]
  })
  assert.deepEqual(wrong, [])
})

test('says nothing when the page has no answer', () => {
  const questions = [
    'Do you know Python?',
    'Have you used Kubernetes?',
    'Do you know Rust?',
    'What is the weather today?',
    'What time is it?',
    'Do you use Docker?',
    'Write me a poem',
    'What is the capital of France?',
    'Who won the election?',
    'asdfghjkl',
    '???',
    '',
  ]
  assert.deepEqual(
    questions.flatMap((question) => (ids(question).length > 0 ? [`${question} -> ${ids(question).join(', ')}`] : [])),
    [],
  )
})

test('a question that names two skills gets both', () => {
  assert.deepEqual(ids('Do you know Java and Kotlin?').sort(), ['java', 'kotlin'])
})

test('says so when it only recognised part of the question', () => {
  assert.deepEqual(ids('Do you know Java and Python?'), ['java'])
  assert.equal(ask('Do you know Java and Python?').partial, true)
  assert.equal(ask('Do you know Java?').partial, false)
})

test('every suggestion has an answer, and every answer has its own id', () => {
  for (const suggestion of suggestions) assert.equal(ids(suggestion).length, 1, suggestion)
  assert.equal(new Set(answers.map((answer) => answer.id)).size, answers.length)
})

test('words keeps names whole, and nearly forgives one slip', () => {
  assert.deepEqual(words('C#, Node.js & full-stack'), ['c#', 'node.js', 'fullstack'])
  assert.ok(nearly('kotlen', 'kotlin'))
  assert.ok(nearly('javscript', 'javascript'))
  assert.ok(nearly('mysql', 'myslq'))
  assert.ok(!nearly('java', 'kotlin'))
})
