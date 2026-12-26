import { MotionConfig } from 'motion/react'
import { Ask } from './components/Ask'
import { Community } from './components/Community'
import { Contact } from './components/Contact'
import { Experience } from './components/Experience'
import { Hero } from './components/Hero'
import { Navbar } from './components/Navbar'
import { Projects } from './components/Projects'
import { ScrollProgress } from './components/ScrollProgress'
import { Shipping } from './components/Shipping'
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
        <Shipping />
        <Projects />
        <Community />
      </main>
      <Contact />
      <Ask />
    </MotionConfig>
  )
}
