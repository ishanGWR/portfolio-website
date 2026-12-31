import { useEffect, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing'
import { usePortfolio, closePage } from '../portfolio/state'
import { quality } from '../final/Hud'
import { sound } from '../final/audio'
import { Scene } from './Scene'
import { PROJECTS } from './data'

const css = `.pr{position:fixed;inset:0;z-index:40;background:#03040b;color:#fff;font-family:system-ui}
.pr button,.pr a.btn{background:#0a1024cc;border:1px solid #4aa8ff77;border-radius:10px;color:#fff;font:600 13px system-ui;padding:10px 14px;cursor:pointer;text-decoration:none}
.pr nav{position:absolute;top:10px;left:0;right:0;display:flex;gap:6px;justify-content:center;flex-wrap:wrap}
.pr h1{position:absolute;left:3vw;top:64px;margin:0;font:900 clamp(22px,3.4vw,44px) system-ui;letter-spacing:.08em;pointer-events:none}
.pr h1 small{display:block;font:400 14px system-ui;letter-spacing:0;color:#9fb4ff}
.pr footer{position:absolute;bottom:12px;left:0;right:0;display:grid;gap:10px;justify-items:center}
.pr .row{display:flex;gap:6px;flex-wrap:wrap;justify-content:center}
.pr aside{position:absolute;right:0;top:0;bottom:0;width:min(460px,100vw);overflow:auto;box-sizing:border-box;padding:24px;background:#070b1aee;line-height:1.6;animation:pr-in .5s both}
@keyframes pr-in{from{translate:100% 0}}`

export default function ProjectShowroom() {
  const [active, setActive] = useState(0), [open, setOpen] = useState(false), [muted, setMuted] = useState(sound.muted)
  const p = PROJECTS[active], lite = quality === 'low' || matchMedia('(max-width:800px)').matches
  const go = (i: number) => { setOpen(false); setActive((i + PROJECTS.length) % PROJECTS.length) }
  useEffect(() => {
    const key = (e: Event) => {
      const c = (e as CustomEvent<string>).detail
      if (c === 'ArrowRight' || c === 'KeyD') go(active + 1)
      if (c === 'ArrowLeft' || c === 'KeyA') go(active - 1)
      if (c === 'KeyE' || c === 'Enter') setOpen(true)
      if (c === 'Escape' || c === 'Backspace') open ? setOpen(false) : closePage()
    }
    addEventListener('page-key', key)
    return () => removeEventListener('page-key', key)
  }, [active, open])
  return <div className="pr">
    <style>{css}</style>
    <Canvas dpr={lite ? 1 : [1, 1.5]} camera={{ position: [-6, 6, 16], fov: 48 }}>
      <Scene active={active} zoom={open} lite={lite} onPick={i => i === active ? setOpen(true) : go(i)} />
      {!lite && <EffectComposer><Bloom mipmapBlur luminanceThreshold={0.9} intensity={0.8} /><Vignette darkness={0.6} /></EffectComposer>}
    </Canvas>
    <nav><button style={{ border: 0 }} onClick={closePage}>ISHAN</button><button onClick={closePage}>HOME</button>
      {['about', 'projects', 'skills', 'contact'].map(id => <button key={id} onClick={() => usePortfolio.setState({ open: id })}>{id.toUpperCase()}</button>)}
      <button onClick={() => { sound.muted = !muted; setMuted(!muted) }}>{muted ? '🔇 Sound off' : '🔊 Sound on'}</button></nav>
    <h1>PROJECT ARCHIVE<small>Things I’ve imagined, designed and built.</small></h1>
    <footer>
      <div>0{active + 1}/0{PROJECTS.length} · <b style={{ color: p.color }}>{p.name}</b></div>
      <button onClick={() => setOpen(true)}>Press E or click to explore</button>
      <div className="row"><button onClick={() => go(active - 1)}>←</button>{PROJECTS.map((x, i) => <button key={x.name} aria-label={x.name} style={{ background: i === active ? x.color : undefined }} onClick={() => go(i)}>0{i + 1}</button>)}<button onClick={() => go(active + 1)}>→</button></div>
      <button onClick={closePage}>Back to city</button>
    </footer>
    {open && <aside style={{ borderLeft: `4px solid ${p.color}` }}>
      <button onClick={() => setOpen(false)}>← Back to showroom</button>
      <h2 style={{ color: p.color }}>{p.name}</h2><p>{p.about}</p>
      {p.role && <p><b>My role:</b> {p.role}</p>}{p.tech && <p><b>Technologies:</b> {p.tech}</p>}
      {p.url && <><iframe src={p.url} title={`${p.name} preview`} sandbox="allow-scripts allow-same-origin" style={{ width: '100%', height: 260, border: 0, background: '#fff' }} />
        <p><small>If the preview stays blank, the site does not allow embedding.</small></p><a className="btn" href={p.url} target="_blank" rel="noreferrer">View Live Project ↗</a></>}
    </aside>}
  </div>
}
