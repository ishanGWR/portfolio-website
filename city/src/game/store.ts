import { create } from 'zustand'
import * as THREE from 'three'
export const useGame = create(() => ({ mode: 'drive' as 'drive' | 'walk', paused: false }))
export const keys = new Set<string>()
export const carState = { pos: new THREE.Vector3(0, 1.2, 0), yaw: 0, speed: 0 }
export const look = { yaw: 0, pitch: 0.28 }
export const down = (...k: string[]) => k.some(c => keys.has(c))

addEventListener('keydown', e => {
  if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault()
  if (e.code === 'Escape' && !e.repeat) useGame.setState(s => ({ paused: !s.paused }))
  keys.add(e.code)
})
addEventListener('keyup', e => keys.delete(e.code))
addEventListener('blur', () => keys.clear())
addEventListener('pointermove', e => {
  if (!e.buttons || useGame.getState().paused) return
  look.yaw -= e.movementX * 0.005
  look.pitch = THREE.MathUtils.clamp(look.pitch + e.movementY * 0.004, 0.05, 1.2)
})
