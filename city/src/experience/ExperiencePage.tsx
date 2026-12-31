import { useRef, useState } from 'react'
import { AnimatePresence, motion, MotionConfig, useScroll, useSpring, type MotionStyle } from 'framer-motion'
import { ChevronDown, ArrowLeft, FolderKanban, Cpu } from 'lucide-react'
import { usePortfolio, closePage } from '../portfolio/state'
import { EXPERIENCE, HIGHLIGHTS } from './data'
import { css } from './styles'

const go = (open: string) => usePortfolio.setState({ open })
const reveal = { initial: { opacity: 0, y: 48 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: 0.2 }, transition: { duration: 0.6 } }

function Card({ x }: { x: typeof EXPERIENCE[number] }) {
  const [open, setOpen] = useState(false)
return <motion.article
  className="card glass"
  style={{ '--c': x.color } as MotionStyle}
  {...reveal}
>
    <span className="node"><x.Icon size={20} /></span>
    <span className="badge">{x.badge}</span>
    <h3>{x.role}</h3><div className="org">{x.org}</div>
    <button aria-expanded={open} onClick={() => setOpen(!open)}>Explore Experience <motion.span animate={{ rotate: open ? 180 : 0 }}><ChevronDown size={16} /></motion.span></button>
    <AnimatePresence initial={false}>
      {open && <motion.div style={{ overflow: 'hidden' }} initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
        <h4>Role</h4><p>{x.role}, {x.org}</p>
        <h4>Responsibilities</h4><ul>{x.tasks.map(t => <li key={t}>{t}</li>)}</ul>
        <h4>Key learnings</h4><ul>{x.learnings.map(t => <li key={t}>{t}</li>)}</ul>
      </motion.div>}
    </AnimatePresence>
  </motion.article>
}

export default function ExperiencePage() {
  const page = useRef<HTMLDivElement>(null), line = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ container: page, target: line, offset: ['start center', 'end center'] })
  const grow = useSpring(scrollYProgress, { stiffness: 90, damping: 20 })
  const to = (id: string) => page.current!.querySelector('#' + id)!.scrollIntoView({ behavior: 'smooth' })
  return <MotionConfig reducedMotion="user">
    <motion.div ref={page} className="xp" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <style>{css}</style>
      <nav><button onClick={closePage}><ArrowLeft size={14} /> City</button>
        {['about', 'projects', 'skills', 'experience', 'contact'].map(id => <button key={id} className={id === 'experience' ? 'on' : ''} onClick={() => go(id)}>{id}</button>)}</nav>
      <header>
        {Array.from({ length: 36 }, (_, i) => <i key={i} className="dot" style={{ left: `${i * 37 % 100}%`, animationDelay: `${-i * 0.7}s`, animationDuration: `${9 + i % 7}s` }} />)}
        <div className="orbit" aria-hidden><b /><b /><b /></div>
        <motion.small initial={{ opacity: 0 }} animate={{ opacity: 1 }}>MY JOURNEY</motion.small>
        <motion.h1 initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>Experience Beyond <em>Code.</em></motion.h1>
        <p>From building digital experiences to managing real-world technology, every opportunity has shaped the way I think, build and lead.</p>
        <p className="who">Ishan · Student, Developer, Tech Enthusiast & Event Technology Professional</p>
        <button className="scroll" onClick={() => to('journey')} aria-label="Scroll down"><ChevronDown /></button>
      </header>
      <section id="journey" ref={line} className="timeline">
        <div className="rail"><motion.div style={{ scaleY: grow }} /></div>
        {EXPERIENCE.map(x => <Card key={x.role} x={x} />)}
      </section>
      <section>
        <h2>Beyond the Job Title</h2>
        <div className="grid">{HIGHLIGHTS.map(([Icon, text], i) => <motion.div key={text} {...reveal} transition={{ delay: i * 0.07 }}>
          <motion.div className="glass tile" whileHover={{ rotateX: 8, rotateY: -10, scale: 1.05 }}><Icon size={30} /><p>{text}</p></motion.div>
        </motion.div>)}</div>
      </section>
      <section className="quote">
        <h2>{'Experience is not just what you do. It’s what you learn, solve and build along the way.'.split(' ').map((w, i) =>
          <motion.span key={i} initial={{ opacity: 0.08 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.09 }}>{w} </motion.span>)}</h2>
      </section>
      <footer>
        <div className="row"><button onClick={() => go('projects')}><FolderKanban size={16} /> See Projects</button><button onClick={() => go('skills')}><Cpu size={16} /> Explore Skills</button><button onClick={() => go('contact')}>Contact me</button></div>
        <p>© {new Date().getFullYear()} Ishan Chouhan · Built with React</p>
      </footer>
    </motion.div>
  </MotionConfig>
}
