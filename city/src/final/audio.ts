import { carState, down, useGame } from '../game/store'
export const sound = { volume: 0.6, muted: false }
let started = false

// all sounds are synthesised, so there are no audio files to download
export function startAudio() {
  if (started) return
  started = true
  const ac = new AudioContext(), master = ac.createGain()
  ac.resume(); master.connect(ac.destination)
  const noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate)
  noise.getChannelData(0).forEach((_, i, d) => { d[i] = Math.random() * 2 - 1 })
  const gain = (v: number, to: AudioNode = master) => { const g = ac.createGain(); g.gain.value = v; g.connect(to); return g }
  const filter = (type: BiquadFilterType, f: number, to: AudioNode) => { const n = ac.createBiquadFilter(); n.type = type; n.frequency.value = f; n.connect(to); return n }
  const loop = (to: AudioNode) => { const s = ac.createBufferSource(); s.buffer = noise; s.loop = true; s.connect(to); s.start() }
  const osc = (type: OscillatorType, f: number, to: AudioNode) => { const o = ac.createOscillator(); o.type = type; o.frequency.value = f; o.connect(to); o.start(); return o }
  const blip = (type: OscillatorType, f: number, end: number, dur: number, vol: number) => {
    const g = gain(vol), o = osc(type, f, g)
    o.frequency.exponentialRampToValueAtTime(end, ac.currentTime + dur)
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur); o.stop(ac.currentTime + dur)
  }
  loop(filter('lowpass', 350, gain(0.12)))     // city and traffic rumble
  loop(filter('bandpass', 900, gain(0.025)))   // wind
  for (const f of [130.8, 196, 246.9, 329.6]) osc('sine', f, gain(0.012)) // soft music pad
  const engineGain = gain(0), engine = osc('sawtooth', 50, filter('lowpass', 500, engineGain))
  let tick = 0
  setInterval(() => {
    const { mode, paused } = useGame.getState(), t = ac.currentTime
    master.gain.setTargetAtTime(sound.muted || paused || document.hidden ? 0 : sound.volume, t, 0.1)
    engine.frequency.setTargetAtTime(45 + (Math.abs(carState.speed) % 14) * 7 + Math.abs(carState.speed) * 2, t, 0.1)
    engineGain.gain.setTargetAtTime(mode === 'drive' ? 0.09 : 0, t, 0.2)
    if (paused) return
    if (Math.random() < 0.025) blip('sine', 2600 + Math.random() * 900, 3800, 0.14, 0.04) // birds
    if (mode === 'walk' && down('KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight') && ++tick % 4 === 0) blip('triangle', 110, 50, 0.08, 0.25)
  }, 100)
  addEventListener('keydown', e => { if (e.code === 'KeyH' && !e.repeat) { blip('square', 420, 410, 0.5, 0.12); blip('square', 340, 330, 0.5, 0.12) } })
}
