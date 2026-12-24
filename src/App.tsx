import { MotionConfig } from 'motion/react'
import { Contact } from './components/Contact'
import { Experience } from './components/Experience'
import { Hero } from './components/Hero'
import { Navbar } from './components/Navbar'
import { Projects } from './components/Projects'
import { ScrollProgress } from './components/ScrollProgress'
import { Workflow } from './components/Workflow'

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ScrollProgress />
      <Navbar />
      <main>
        <Hero />
        <Experience />
        <Workflow />
        <Projects />
      </main>
      <Contact />
    </MotionConfig>
  )
}
