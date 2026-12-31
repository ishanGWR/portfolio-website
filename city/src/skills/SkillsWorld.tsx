import { useEffect, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing'
import { usePortfolio, closePage } from '../portfolio/state'
import { quality } from '../final/Hud'
import { sound } from '../final/audio'
import { SkillsScene } from './SkillsScene'
import { ZONES } from './data'

const css = `.sk{position:fixed;inset:0;z-index:40;background:#03050d;color:#fff;font-family:system-ui;text-align:center}
.sk button{background:#0a1024bb;border:1px solid #4aa8ff66;border-radius:10px;color:#fff;font:600 12px system-ui;padding:9px 12px;cursor:pointer}
.sk .row{display:flex;gap:6px;justify-content:center;flex-wrap:wrap}
.sk header{position:absolute;top:10px;left:8px;right:8px;pointer-events:none}.sk header button{pointer-events:auto}
.sk h1{margin:12px 0 2px;font:800 clamp(20px,3vw,38px) system-ui;letter-spacing:.12em}
.sk footer{position:absolute;bottom:12px;left:8px;right:8px;display:grid;gap:8px}`

export default function SkillsWorld() {
  const [zone, setZone] = useState<number | null>(null), [muted, setMuted] = useState(sound.muted)
  const lite = quality === 'low' || matchMedia('(max-width:800px)').matches
  const step = (d: number) => setZone(z => z === null ? 0 : (z + d + 6) % 6)
  useEffect(() => {
    const key = (e: Event) => {
      const c = (e as CustomEvent<string>).detail
      if (c === 'ArrowRight' || c === 'KeyD') step(1)
      if (c === 'ArrowLeft' || c === 'KeyA') step(-1)
      if (c === 'KeyE' || c === 'Enter') setZone(z => z ?? 0)
      if (/^Digit[1-6]$/.test(c)) setZone(+c[5] - 1)
      if (c === 'Escape' || c === 'Backspace') zone === null ? closePage() : setZone(null)
    }
    addEventListener('page-key', key)
    return () => removeEventListener('page-key', key)
  }, [zone])
  return <div className="sk">
    <style>{css}</style>
    <Canvas shadows={!lite} dpr={lite ? 1 : [1, 1.5]} camera={{ position: [0, 3, 46], fov: 48 }}>
      <SkillsScene zone={zone} lite={lite} onPick={setZone} />
      {!lite && <EffectComposer><Bloom mipmapBlur luminanceThreshold={0.9} intensity={0.8} /><Vignette darkness={0.6} /></EffectComposer>}
    </Canvas>
    <header>
      <div className="row"><button onClick={closePage}>ISHAN</button><button onClick={closePage}>HOME</button>
        {['about', 'projects', 'skills', 'experience', 'contact'].map(id => <button key={id} onClick={() => usePortfolio.setState({ open: id })}>{id.toUpperCase()}</button>)}
        <button onClick={() => { sound.muted = !muted; setMuted(!muted) }}>{muted ? '🔇 Sound off' : '🔊 Sound on'}</button></div>
      <h1>MY TECHNICAL UNIVERSE</h1><small>Technologies, tools and creativity behind everything I build.</small>
    </header>
    <footer>
      <b style={{ color: zone === null ? '#8fe8ff' : ZONES[zone].color }}>{zone === null ? 'Skill Matrix · overview' : `Zone 0${zone + 1} · ${ZONES[zone].name}`}</b>
      <div className="row">{ZONES.map((z, i) => <button key={z.name} aria-label={z.name} style={{ borderColor: z.color, background: zone === i ? z.color + '66' : undefined }} onClick={() => setZone(i)}>0{i + 1}</button>)}</div>
      <div className="row">{zone === null ? <button onClick={() => setZone(0)}>Explore Skills</button> : <button onClick={() => setZone(null)}>Overview (Esc)</button>}<button onClick={closePage}>Back to City</button></div>
    </footer>
  </div>
}
