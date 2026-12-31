import { lazy, Suspense } from 'react'
import { SECTIONS } from './content'
import { usePortfolio, openPage, closePage } from './state'
import { door } from './sites'
const AboutPage = lazy(() => import('../about/AboutPage'))
const Showroom = lazy(() => import('../projects/ProjectShowroom'))
const SkillsWorld = lazy(() => import('../skills/SkillsWorld'))
const ExperiencePage = lazy(() => import('../experience/ExperiencePage'))
const ContactPage = lazy(() => import('../contact/ContactPage'))

const glass = { background: '#0d1117ee', color: '#fff', border: '1px solid #fff3', borderRadius: 10, fontFamily: 'system-ui' }
export function PortfolioUI() {
  const { near, open } = usePortfolio()
  const s = SECTIONS.find(x => x.id === open), n = SECTIONS.find(x => x.id === near)
  return <>
    <svg viewBox="-185 -215 370 435" width="140" style={{ ...glass, position: 'fixed', right: 12, top: 12 }}>
      {[-175, -105, -35, 35, 105, 175].map(r => <path key={r} d={`M${r} -175V175M-175 ${r}H175`} stroke="#666" strokeWidth="10" />)}
      {SECTIONS.map(x => <circle key={x.id} cx={door(x.id)[0]} cy={door(x.id)[1]} r="9" fill={x.color} />)}
      <circle id="me" r="7" fill="#fff" />
    </svg>
    {n && !open && <button onClick={() => openPage(n.id)} style={{ ...glass, position: 'fixed', bottom: 80, left: '50%', transform: 'translateX(-50%)', padding: '12px 20px', zIndex: 6 }}>Press E to open {n.title}</button>}
    {s?.id === 'about' && <Suspense fallback={null}><AboutPage /></Suspense>}
    {s?.id === 'projects' && <Suspense fallback={null}><Showroom /></Suspense>}
    {s?.id === 'skills' && <Suspense fallback={null}><SkillsWorld /></Suspense>}
    {s?.id === 'experience' && <Suspense fallback={null}><ExperiencePage /></Suspense>}
    {s?.id === 'contact' && <Suspense fallback={null}><ContactPage /></Suspense>}
    {s && !['about', 'projects', 'skills', 'experience', 'contact'].includes(s.id) && <div style={{ position: 'fixed', inset: 0, zIndex: 40 }}>
      <iframe src={`/${s.id}.html`} title={s.title} style={{ width: '100%', height: '100%', border: 0, background: '#f6f1e7' }} />
      <button onClick={closePage} style={{ ...glass, position: 'fixed', top: 16, left: 16, padding: '10px 20px', cursor: 'pointer' }}>← Back to car</button>
    </div>}
  </>
}
