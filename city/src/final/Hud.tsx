import { useEffect, useRef, useState } from 'react'
import { useProgress } from '@react-three/drei'
import { useGame } from '../game/store'
import { sound, startAudio } from './audio'

useGame.setState({ paused: true }) // wait for the start button
export const quality = localStorage.getItem('quality') ?? (matchMedia('(pointer: coarse)').matches ? 'low' : 'high')

const btn = { background: '#0d1117cc', color: '#fff', border: '1px solid #fff4', borderRadius: 10, font: '600 16px system-ui', padding: '12px 16px', userSelect: 'none', touchAction: 'none' } as const
const send = (type: string, code: string) => dispatchEvent(new KeyboardEvent(type, { code }))
const Key = ({ code, label }: { code: string; label: string }) => {
  const up = () => { if (code !== 'KeyE') send('keyup', code) }
  return <button style={btn} onPointerDown={() => send('keydown', code)} onPointerUp={up} onPointerCancel={up} onPointerLeave={up}>{label}</button>
}

const loaderCss = `html,body,#root{margin:0;padding:0;width:100%;height:100%;overflow:hidden}
.ld{position:fixed;inset:0;width:100vw;height:100vh;height:100dvh;z-index:30;overflow:hidden;background:#050716;color:#fff;font-family:system-ui;text-align:center;transition:opacity 1s,visibility 1s}
.ld.done{opacity:0;visibility:hidden}
.ld-art{position:absolute;left:50%;top:50%;translate:-50% -50%;width:max(100vw,177.69vh);width:max(100vw,177.69dvh);aspect-ratio:1672/941;container-type:inline-size;background:url(/loading.jpg) center center/cover no-repeat}
.ld-load{position:absolute;left:31.4%;width:37%;top:51.6%;font-size:1.2cqw}
.ld-row{display:flex;align-items:center;gap:1.5cqw}
.ld-bar{flex:0 0 88.6%;height:2cqw;border:2px solid #6f8bff;border-radius:99px;padding:3px;box-sizing:border-box;box-shadow:0 0 12px #3d7bff}
.ld-bar div{height:100%;border-radius:99px;background:linear-gradient(90deg,#2ee6ff,#3da5ff 70%,#b36bff);box-shadow:0 0 10px #2ee6ff;transition:width .4s}
.ld-row b{font-size:1.9cqw}
.ld-text{width:88.6%;margin-top:1.6cqw;letter-spacing:.12em}
.ld-tall{display:none}
@media(max-aspect-ratio:6/5){
.ld-art{left:0;top:0;translate:none;width:100%;height:100%;aspect-ratio:auto;background:none}
.ld-art::before{content:'';position:absolute;inset:-30px;background:url(/loading.jpg) center center/cover;filter:blur(16px) brightness(.45)}
.ld-tall{display:block;position:absolute;background-image:url(/loading.jpg);background-repeat:no-repeat;mask-image:radial-gradient(ellipse closest-side,#000 75%,transparent)}
.ld-title{left:0;top:12%;width:100%;aspect-ratio:800/290;background-size:209% auto;background-position:48.2% 23%}
.ld-car{left:-4%;bottom:4%;width:66%;aspect-ratio:660/300;background-size:253.3% auto;background-position:3% 86%}
.ld-man{right:-4%;bottom:5%;width:46%;aspect-ratio:420/420;background-size:398% auto;background-position:92% 81%}
.ld-load{left:8%;width:84%;top:45%;font-size:14px}
.ld-bar{height:16px;flex:1}.ld-row b{font-size:18px}.ld-text{width:100%;margin-top:14px}}`

// fades out once every model has arrived and nothing new has started for 2.5 seconds
function Loader({ onStart }: { onStart: () => void }) {
  const { active, progress, errors } = useProgress()
  const [ready, setReady] = useState(false), best = useRef(0)
  best.current = Math.max(best.current, progress)
  useEffect(() => {
    if (active || ready) return
    const t = setTimeout(() => setReady(true), 2500)
    return () => clearTimeout(t)
  }, [active, ready])
  useEffect(() => { const t = setTimeout(() => setReady(true), 90000); return () => clearTimeout(t) }, [])
  useEffect(() => { if (ready) onStart() }, [ready])
  const percent = ready ? 100 : Math.min(99, Math.round(best.current))
  return <div className={ready ? 'ld done' : 'ld'} aria-hidden={ready}>
    <style>{loaderCss}</style>
    <div className="ld-art">
      <div className="ld-tall ld-title" role="img" aria-label="Ishan" />
      <div className="ld-load">
        <div className="ld-row" role="progressbar" aria-valuenow={percent}>
          <div className="ld-bar"><div style={{ width: `${percent}%` }} /></div><b>{percent}%</b>
        </div>
        <div className="ld-text">{ready ? 'Your city is ready' : 'Loading Amazing Content…'}</div>
        {errors.length > 0 && <div style={{ color: '#ffb4a8', fontSize: 12 }}>Could not load: {errors.join(', ')}</div>}
      </div>
      <div className="ld-tall ld-car" /><div className="ld-tall ld-man" />
    </div>
  </div>
}

// browsers only allow sound after a click, tap or key press
const unlock = () => { for (const e of ['pointerdown', 'keydown']) addEventListener(e, startAudio, { once: true }) }

export function Hud() {
  const [settings, setSettings] = useState(false), [, redraw] = useState(0)
  const touch = matchMedia('(pointer: coarse)').matches
  return <>
    <style>{`canvas{touch-action:none} @media(max-width:700px){nav button{font-size:11px;padding:5px 7px!important} svg{width:90px;top:90px!important} p{display:none}}`}</style>
    <button style={{ ...btn, position: 'fixed', right: 12, bottom: touch ? 210 : 72, zIndex: 5 }} onClick={e => { e.currentTarget.blur(); setSettings(!settings) }}>⚙ Settings</button>
    {settings && <div style={{ ...btn, position: 'fixed', right: 12, bottom: touch ? 265 : 125, zIndex: 5, display: 'grid', gap: 10 }}>
      <label>Volume <input type="range" min="0" max="1" step="0.05" defaultValue={sound.volume} onChange={e => { sound.volume = +e.target.value }} /></label>
      <label><input type="checkbox" checked={sound.muted} onChange={() => { sound.muted = !sound.muted; redraw(n => n + 1) }} /> Mute</label>
      <label>Graphics (reloads) <select value={quality} onChange={e => { localStorage.setItem('quality', e.target.value); location.reload() }}>
        <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></label>
    </div>}
    {touch && <>
      <div style={{ position: 'fixed', left: 12, bottom: 40, display: 'flex', gap: 8, zIndex: 5 }}><Key code="KeyA" label="◀" /><Key code="KeyD" label="▶" /></div>
      <div style={{ position: 'fixed', right: 12, bottom: 40, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, zIndex: 5 }}>
        <Key code="KeyE" label="E" /><Key code="KeyW" label="▲" /><Key code="Space" label="Brake" /><Key code="KeyS" label="▼" />
      </div>
    </>}
    
    <Loader onStart={() => { unlock(); useGame.setState({ paused: false }) }} />
  </>
}
