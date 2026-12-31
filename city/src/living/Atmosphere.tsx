import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { Sky, Stars } from '@react-three/drei'
import { canvas, rand } from '../world/textures'
import { carState, keys, useGame } from '../game/store'

const wind = { value: 0 }
export function Atmosphere() {
  const scene = useThree(s => s.scene)
  const sky = useRef<any>(null), sun = useRef<THREE.DirectionalLight>(null), hemi = useRef<THREE.HemisphereLight>(null)
  const head = useRef<THREE.SpotLight>(null), rain = useRef<THREE.Points>(null), stars = useRef<THREE.Group>(null), clouds = useRef<THREE.Group>(null)
  const st = useRef({ hour: 10, wet: false, t: 0, patched: false })
  const a = useMemo(() => ({
    puff: canvas(g => {
      for (let i = 0; i < 40; i++) {
        const x = 60 + rand() * 136, y = 90 + rand() * 76, grad = g.createRadialGradient(x, y, 0, x, y, 55)
        grad.addColorStop(0, 'rgba(255,255,255,.35)'); grad.addColorStop(1, 'rgba(255,255,255,0)')
        g.fillStyle = grad; g.fillRect(0, 0, 256, 256)
      }
    }),
    drops: new Float32Array(9000).map((_, i) => (rand() - (i % 3 === 1 ? 0 : 0.5)) * (i % 3 === 1 ? 30 : 60)),
    night: new THREE.Color('#0b1020'), day: new THREE.Color('#b7c6d3'), dir: new THREE.Vector3(),
    target: new THREE.Object3D(),
  }), [])

  useFrame(({ camera }, dt) => {
    const s = st.current
    if (useGame.getState().paused) return
    s.t += dt; wind.value = s.t
    if (keys.delete('KeyN')) s.hour += 4
    if (keys.delete('KeyP')) s.wet = !s.wet
    s.hour = (s.hour + dt / 15) % 24 // one day lasts six minutes
    const ang = ((s.hour - 6) / 24) * Math.PI * 2
    a.dir.set(Math.cos(ang) * 0.8, Math.sin(ang), 0.45).normalize()
    const day = THREE.MathUtils.smoothstep(a.dir.y, -0.1, 0.3), dim = s.wet ? 0.45 : 1
    sky.current.material.uniforms.sunPosition.value.copy(a.dir)
    sun.current!.position.copy(a.dir).multiplyScalar(250)
    sun.current!.intensity = 2.4 * day * dim
    hemi.current!.intensity = 0.15 + 0.4 * day
    scene.environmentIntensity = 0.08 + 0.9 * day * dim
    const fog = scene.fog as THREE.Fog
    fog.color.copy(a.night).lerp(a.day, day * dim); fog.near = s.wet ? 40 : 180; fog.far = s.wet ? 350 : 700
    stars.current!.visible = day < 0.2 && !s.wet
    clouds.current!.children.forEach(c => { c.position.x = ((c.position.x + 600 + dt * 3) % 1200) - 600; (c as THREE.Sprite).material.opacity = 0.15 + 0.7 * day })
    rain.current!.visible = s.wet
    rain.current!.position.set(camera.position.x, -((s.t * 25) % 30), camera.position.z)
    // headlight follows the player car
    const fx = Math.sin(carState.yaw), fz = Math.cos(carState.yaw)
    head.current!.position.set(carState.pos.x + fx * 2.3, carState.pos.y + 0.2, carState.pos.z + fz * 2.3)
    a.target.position.set(carState.pos.x + fx * 20, 0, carState.pos.z + fz * 20); a.target.updateMatrixWorld()
    head.current!.intensity = day < 0.5 ? 600 : 0
    // street lamps, neon flicker and tree sway, applied to the existing materials
    scene.traverse((m: any) => {
      const mat = m.material
      if (!mat?.emissive) return
      const hex = mat.emissive.getHexString()
      if (hex === 'ffd58a') mat.emissiveIntensity = day < 0.5 ? 3 : 0.1
      if (hex === 'ff3d77') mat.emissiveIntensity = day < 0.5 ? (Math.sin(s.t * 31) + Math.sin(s.t * 7) > 1.5 ? 0.4 : 2.5) : 0.6
      if (!s.patched && m.isInstancedMesh && mat.side === THREE.DoubleSide) {
        mat.onBeforeCompile = (sh: any) => {
          sh.uniforms.uWind = wind
          sh.vertexShader = 'uniform float uWind;\n' + sh.vertexShader.replace('#include <begin_vertex>',
            '#include <begin_vertex>\ntransformed.x += sin(uWind * 1.6 + instanceMatrix[3].x + position.y) * 0.025 * position.y;')
        }
        mat.needsUpdate = true
      }
    })
    if (scene.getObjectByProperty('isInstancedMesh', true)) s.patched = true
  })

  return <>
    <fog attach="fog" args={['#b7c6d3', 180, 700]} />
    <Sky ref={sky} distance={2000} turbidity={6} />
    <group ref={stars}><Stars radius={900} count={2500} factor={12} fade /></group>
    <hemisphereLight ref={hemi} args={['#cfe4ff', '#4a4034', 0.5]} />
    <directionalLight ref={sun} castShadow color="#ffe2bd" shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.05}
      shadow-camera-left={-220} shadow-camera-right={220} shadow-camera-top={220} shadow-camera-bottom={-220} shadow-camera-far={600} />
    <primitive object={a.target} />
    <spotLight ref={head} target={a.target} angle={0.55} penumbra={0.6} distance={60} color="#fff1d0" />
    <group ref={clouds}>{Array.from({ length: 18 }, (_, i) => <sprite key={i} position={[(i * 227) % 1200 - 600, 160 + (i % 4) * 25, (i * 383) % 1000 - 500]} scale={[180, 90, 1]}>
      <spriteMaterial map={a.puff} transparent depthWrite={false} fog={false} /></sprite>)}</group>
    <points ref={rain} frustumCulled={false}>
      <bufferGeometry><bufferAttribute attach="attributes-position" args={[a.drops, 3]} /></bufferGeometry>
      <pointsMaterial size={0.12} color="#bcd0e4" transparent opacity={0.7} />
    </points>
  </>
}
