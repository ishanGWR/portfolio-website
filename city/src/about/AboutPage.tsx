import { Suspense, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing'
import { usePortfolio, closePage } from '../portfolio/state'
import { quality } from '../final/Hud'
import { Scene } from './Scene'

const CARDS: [string, string][] = [
  ['MY JOURNEY', 'A student and developer, and Tech Head at KUSGC, where I contributed to technical planning and execution of event technology.'],
  ['WHAT I BUILD', 'Moodify (emotion-based music player), AI Geo Tag (campus capture game), an AI Agent and this 3D portfolio.'],
  ['MY INTERESTS', 'Web development, artificial intelligence, interactive 3D environments and creative technology.'],
  ['MY GOALS', 'To turn creative ideas into functional projects that solve real-world problems.'],
  ['MY PERSONALITY', 'Passionate, curious and keen to experiment with new technologies.'],
]
const css = `.ab{position:fixed;inset:0;z-index:40;background:#03040c;color:#fff;font-family:system-ui}
.ab p{position:static}
.ab nav{position:absolute;top:14px;left:50%;transform:translateX(-50%);display:flex;background:#0a1024cc;border:1px solid #3d7bff55;border-radius:30px;padding:4px;max-width:96vw;overflow-x:auto}
.ab button{background:none;border:0;color:#fff;font:600 13px system-ui;padding:10px 14px;cursor:pointer;white-space:nowrap}
.ab .glow{border:1px solid #4aa8ff;border-radius:12px;box-shadow:0 0 18px #3d7bff88;background:#0a1024cc}
.ab .text{position:absolute;left:4vw;top:16vh;width:min(420px,36vw);pointer-events:none;animation:in 1.2s .8s both}
.ab h1{font:italic 900 clamp(38px,6vw,84px)/.9 system-ui;margin:0}
.ab b{background:linear-gradient(90deg,#4ad0ff,#b36bff);-webkit-background-clip:text;color:transparent}
.ab .box{background:#0a1024aa;border:1px solid #ffffff22;border-radius:14px;padding:16px;line-height:1.6;backdrop-filter:blur(8px)}
@keyframes in{from{opacity:0;transform:translateY(24px)}}
@media(max-width:800px){.ab .text{top:auto;bottom:70px;width:92vw;font-size:13px}.ab h1{font-size:34px}}`

export default function AboutPage() {
  const [card, setCard] = useState<number | null>(null)
  const lite = quality === 'low' || matchMedia('(max-width: 800px)').matches
  const go = (open: string) => usePortfolio.setState({ open }) // switch section without adding history
  return <div className="ab">
    <style>{css}</style>
    <Canvas shadows={!lite} dpr={lite ? 1 : [1, 1.5]} camera={{ position: [0, 4, 14], fov: 42 }}>
      <Suspense fallback={null}><Scene lite={lite} cards={CARDS.map(c => c[0])} onPick={setCard} /></Suspense>
      {!lite && <EffectComposer><Bloom mipmapBlur luminanceThreshold={0.9} intensity={0.8} /><Vignette darkness={0.6} /></EffectComposer>}
    </Canvas>
    <nav>
      <button onClick={closePage}>HOME</button><button style={{ color: '#4ad0ff' }}>ABOUT</button>
      {['projects', 'skills', 'experience', 'contact'].map(id => <button key={id} onClick={() => go(id)}>{id.toUpperCase()}</button>)}
    </nav>
    <button className="glow" style={{ position: 'absolute', right: 16, top: 70 }} onClick={closePage}>EXPLORE CITY →</button>
    <div className="text">
      <h1>ABOUT <b>ME</b></h1>
      <h2 style={{ letterSpacing: 8, margin: '12px 0 4px' }}>ISHAN</h2>
      <small>STUDENT | DEVELOPER | CREATIVE TECHNOLOGIST</small>
      <p className="box">Hi! I’m <b>Ishan</b>, a passionate student and developer interested in building <b>innovative digital experiences</b> using <b>modern technologies</b>. I enjoy exploring web development, <b>artificial intelligence</b>, interactive <b>3D environments</b> and creative technology.</p>
      <button className="glow" style={{ pointerEvents: 'auto' }} onClick={() => go('contact')}>LET’S CONNECT →</button>
    </div>
    {card !== null && <div onClick={() => setCard(null)} style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', background: '#0008' }}>
      <div className="box" style={{ width: 'min(440px,90vw)', animation: 'in .35s both', borderColor: '#4aa8ff' }} onClick={e => e.stopPropagation()}>
        <h3><b>{CARDS[card][0]}</b></h3><p>{CARDS[card][1]}</p><button className="glow" onClick={() => setCard(null)}>Close</button>
      </div>
    </div>}
  </div>
}
