import { useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { EffectComposer, N8AO, Bloom, SMAA, Vignette, ToneMapping } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'
import { carState, useGame } from '../game/store'
import { quality } from '../final/Hud'

export function Graphics() {
  const scene = useThree(s => s.scene), gl = useThree(s => s.gl)
  const done = useRef(false)
  useFrame(() => {
    if (useGame.getState().paused) return
    // keep sharp shadows around the player (Atmosphere sets the sun direction first)
    const sun = scene.getObjectByProperty('isDirectionalLight', true) as THREE.DirectionalLight | undefined
    if (sun) {
      sun.position.add(carState.pos); sun.target.position.copy(carState.pos); sun.target.updateMatrixWorld()
      const c = sun.shadow.camera
      if (c.right !== 80) { c.left = c.bottom = -80; c.right = c.top = 80; c.updateProjectionMatrix() }
    }
    if (done.current) return
    scene.traverse(o => {
      if (o.name !== 'Body') return
      o.traverse((m: any) => {
        if (!m.isMesh) return
        const paint = new THREE.MeshPhysicalMaterial()
        THREE.MeshStandardMaterial.prototype.copy.call(paint, m.material)
        paint.defines = { STANDARD: '', PHYSICAL: '' }
        paint.clearcoat = 1; paint.clearcoatRoughness = 0.04; paint.envMapIntensity = 1.6
        for (const t of [paint.map, paint.normalMap]) if (t) { t.anisotropy = gl.capabilities.getMaxAnisotropy(); t.needsUpdate = true }
        m.material = paint; done.current = true
      })
    })
  })
  if (quality === 'low') return null
  return <EffectComposer multisampling={0}>
    <N8AO aoRadius={2} intensity={2.5} distanceFalloff={1} halfRes={quality !== 'high'} />
    <Bloom mipmapBlur luminanceThreshold={1} intensity={0.6} />
    <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
    <Vignette darkness={0.45} offset={0.3} />
    <SMAA />
  </EffectComposer>
}
