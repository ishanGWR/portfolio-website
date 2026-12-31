import { Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { Canvas } from '@react-three/fiber'
import { Environment, Sky } from '@react-three/drei'
import { Physics } from '@react-three/rapier'
import { SpeedInsights } from '@vercel/speed-insights/react'
import { City } from './world/City'
import { Vegetation } from './world/Vegetation'
import { Colliders } from './game/Colliders'
import { Car } from './game/Car'
import { Player } from './game/Player'
import { useGame } from './game/store'
import { Atmosphere } from './living/Atmosphere'
import { Traffic } from './living/Traffic'
import { Pedestrians } from './living/Pedestrians'
import { Portfolio } from './portfolio/Portfolio'
import { PortfolioUI } from './portfolio/PortfolioUI'
import { Hud, quality } from './final/Hud'
import { Details } from './details/Details'
import { Graphics } from './fx/Graphics'
import { usePortfolio } from './portfolio/state'

function App() {
  const paused = useGame(s => s.paused), mode = useGame(s => s.mode)
  const aboutOpen = usePortfolio(s => s.open === 'about' || s.open === 'projects' || s.open === 'skills' || s.open === 'experience' || s.open === 'contact')
  return <>
    <Canvas frameloop={aboutOpen ? 'never' : 'always'} shadows={quality !== 'low'} dpr={quality === 'high' ? [1, 2] : quality === 'medium' ? 1 : 0.7} camera={{ position: [31, 5, -12], fov: 55, far: 3000 }}>
      <Environment resolution={512}><Sky sunPosition={[80, 50, 40]} /></Environment>
      <Atmosphere /><City /><Vegetation /><Pedestrians />
      <Physics paused={paused} timeStep={1 / 60}><Colliders /><Suspense fallback={null}><Car /></Suspense><Player /><Traffic /><Portfolio /><Suspense fallback={null}><Details /></Suspense></Physics>
      <Graphics />
    </Canvas>
    <PortfolioUI />
    <Hud />
    <p>WASD or arrows move, Space handbrake, E exit/enter, R reset, N time of day, P rain, Esc pause</p>
    {mode === 'drive' && <b id="speed" style={{ position: 'fixed', right: 24, bottom: 20, color: '#fff', font: '600 36px system-ui', textShadow: '0 1px 6px #000' }} />}
    {paused && <div style={{ position: 'fixed', inset: 0, background: '#000a', display: 'grid', placeContent: 'center' }}>
      <button onClick={() => useGame.setState({ paused: false })} style={{ font: '20px system-ui', padding: '12px 32px' }}>Resume</button>
    </div>}
    <SpeedInsights />
  </>
}
createRoot(document.getElementById('root')!).render(<App />)

import './fx/cursor'
