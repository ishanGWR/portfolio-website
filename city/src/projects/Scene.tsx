import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { Float, MeshReflectorMaterial, RoundedBox, Sparkles, useCursor } from '@react-three/drei'
import { PROJECTS } from './data'

const GAP = 9
type P = [number, number, number]
const Std = ({ c, glow = 0, m = 0.6, r = 0.3 }: { c: string; glow?: number; m?: number; r?: number }) =>
  <meshStandardMaterial color={c} emissive={c} emissiveIntensity={glow} metalness={m} roughness={r} />
function useCanvas(draw: (g: CanvasRenderingContext2D) => void, w = 512, h = 320) {
  return useMemo(() => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')!)
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t
  }, [])
}
function Screen({ lines, color, position, size = [2.6, 1.6] }: { lines: string[]; color: string; position: P; size?: [number, number] }) {
  const map = useCanvas(g => {
    g.fillStyle = '#071027'; g.fillRect(0, 0, 512, 320); g.fillStyle = color; g.fillRect(0, 0, 512, 34)
    g.textAlign = 'center'; lines.forEach((l, i) => { g.fillStyle = i ? '#9fc4ff' : '#fff'; g.font = i ? '24px monospace' : '700 56px system-ui'; g.fillText(l, 256, 120 + i * 48) })
  })
  return <Float speed={2} floatIntensity={0.3} rotationIntensity={0.1} position={position}>
    <RoundedBox args={[size[0] + 0.1, size[1] + 0.1, 0.06]} radius={0.03}><Std c="#151a28" /></RoundedBox>
    <mesh position-z={0.035}><planeGeometry args={size} /><meshBasicMaterial map={map} /></mesh>
  </Float>
}

// many small blocks or bars drawn in one call
function Bars({ count, color, place }: { count: number; color: string; place: (i: number, t: number, o: THREE.Object3D) => void }) {
  const ref = useRef<THREE.InstancedMesh>(null), o = useMemo(() => new THREE.Object3D(), [])
  const run = (t: number) => { for (let i = 0; i < count; i++) { place(i, t, o); o.updateMatrix(); ref.current!.setMatrixAt(i, o.matrix) } ref.current!.instanceMatrix.needsUpdate = true }
  useLayoutEffect(() => run(0), [])
  useFrame(({ clock }) => run(clock.elapsedTime))
  return <instancedMesh ref={ref} args={[undefined, undefined, count]} frustumCulled={false}><boxGeometry /><Std c={color} glow={0.8} /></instancedMesh>
}

function Exhibit({ i, color }: { i: number; color: string }) {
  const spin = useRef<THREE.Group>(null)
  useFrame((_, dt) => { if (spin.current) spin.current.rotation.y += dt * 0.35 })
  const net = useMemo(() => {
    const pts = Array.from({ length: 70 }, () => new THREE.Vector3().randomDirection().multiplyScalar(0.7 + Math.random() * 0.5))
    const pairs = pts.flatMap(a => pts.filter(b => a !== b && a.distanceTo(b) < 0.6).flatMap(b => [a, b]))
    return { nodes: new THREE.BufferGeometry().setFromPoints(pts), links: new THREE.BufferGeometry().setFromPoints(pairs) }
  }, [])
  if (i === 0) return <>
    <Screen position={[0, 2.3, 0]} size={[3.4, 2]} color={color} lines={['KUSGC', 'kusgc.com', 'Website Developer']} />
    <mesh position={[0, 0.8, -0.1]}><cylinderGeometry args={[0.06, 0.3, 1, 24]} /><Std c="#8a93a8" m={1} /></mesh>
  </>
  if (i === 1) return <>
    <Bars count={40} color={color} place={(k, t, o) => { const a = k / 40 * 6.283, h = 0.2 + Math.abs(Math.sin(t * 3 + k * 0.7)) * 0.7; o.position.set(Math.cos(a) * 1.5, 0.4 + h / 2, Math.sin(a) * 1.5); o.rotation.y = -a; o.scale.set(0.1, h, 0.12) }} />
    <group ref={spin} position-y={1.9}>
      <mesh rotation-x={1.2}><cylinderGeometry args={[0.8, 0.8, 0.06, 64]} /><Std c="#10121a" m={0.9} /></mesh>
      <mesh rotation-x={-0.37}><torusGeometry args={[1.15, 0.025, 12, 96]} /><Std c={color} glow={2.5} /></mesh>
    </group>
    <Screen position={[0, 3.3, -0.8]} size={[2, 1]} color={color} lines={['♫ Moodify', 'mood: detecting…']} />
  </>
  if (i === 2) return <>
    <group ref={spin} position-y={1.2} rotation-x={0.15}>
      <mesh><cylinderGeometry args={[1.6, 1.6, 0.1, 48]} /><Std c="#0d2b33" /></mesh>
      <gridHelper args={[2.2, 10, color, '#1d5a66']} position-y={0.06} />
      {Array.from({ length: 9 }, (_, k) => { const x = Math.cos(k * 2.4) * (0.3 + k * 0.13), z = Math.sin(k * 2.4) * (0.3 + k * 0.13)
        return <group key={k} position={[x, 0, z]}><mesh position-y={0.2}><boxGeometry args={[0.2, 0.25 + k % 3 * 0.12, 0.2]} /><Std c="#3c4a5e" /></mesh>
          {k % 2 === 0 && <mesh position-y={0.75} rotation-x={Math.PI}><coneGeometry args={[0.1, 0.28, 16]} /><Std c={k % 4 ? '#ff5b8a' : color} glow={2} /></mesh>}</group> })}
    </group>
    {[-1.7, 1.7].map(x => <Screen key={x} position={[x, 2.6, -0.4]} size={[0.8, 0.8]} color={color} lines={['▚▞▚', '▞▚▞', '▚▚▞']} />)}
  </>
  if (i === 3) return <>
    <group ref={spin} position-y={2}>
      <Bars count={60} color="#2b4f8f" place={(k, _, o) => { const r = Math.sqrt(k / 60) * 0.95, a = k * 2.4, h = 0.15 + (k * 37 % 11) / 18; o.position.set(Math.cos(a) * r, -0.7 + h / 2, Math.sin(a) * r); o.scale.set(0.11, h, 0.11) }} />
      <Bars count={8} color="#ffd060" place={(k, t, o) => { const a = k / 8 * 6.283 + t; o.position.set(Math.cos(a) * 1.15, -0.68, Math.sin(a) * 1.15); o.rotation.y = -a; o.scale.set(0.08, 0.06, 0.18) }} />
      <mesh position-y={-0.73}><cylinderGeometry args={[1.3, 1.3, 0.05, 64]} /><Std c="#101522" /></mesh>
    </group>
    <mesh position-y={2}><sphereGeometry args={[1.5, 48, 32]} /><meshStandardMaterial color="#8fd0ff" transparent opacity={0.14} metalness={1} roughness={0.02} depthWrite={false} /></mesh>
  </>
  return <>
    <group ref={spin} position-y={2.1}>
      <points geometry={net.nodes}><pointsMaterial color="#fff" size={0.07} /></points>
      <lineSegments geometry={net.links}><lineBasicMaterial color={color} transparent opacity={0.45} /></lineSegments>
      {[-0.28, 0.28].map(x => <mesh key={x} position-x={x} scale={[0.75, 0.9, 1.15]}><icosahedronGeometry args={[0.55, 3]} /><meshBasicMaterial color={color} wireframe toneMapped={false} /></mesh>)}
    </group>
    {[-1.9, 1.9].map(x => <Screen key={x} position={[x, 2, 0]} size={[1.1, 0.8]} color={color} lines={['agent', 'ask(query)', '→ reply()']} />)}
  </>
}

function Zone({ i, active, onPick }: { i: number; active: number; onPick: () => void }) {
  const p = PROJECTS[i], on = i === active, ring = useRef<THREE.Group>(null), [hover, setHover] = useState(false)
  useCursor(hover)
  useFrame((_, dt) => { ring.current!.rotation.y += dt * (on ? 0.9 : 0.2) })
  const title = useCanvas(g => { g.font = '800 58px system-ui'; g.textAlign = 'center'; g.shadowColor = p.color; g.shadowBlur = 24; g.fillStyle = '#fff'; g.fillText(p.name.toUpperCase(), 512, 80) }, 1024, 128)
  return <group position={[i * GAP, 0, 0]} onClick={e => { e.stopPropagation(); onPick() }} onPointerOver={() => setHover(true)} onPointerOut={() => setHover(false)}>
    <mesh position-y={0.15} receiveShadow castShadow><cylinderGeometry args={[2.3, 2.5, 0.3, 64]} /><Std c="#111522" m={0.9} /></mesh>
    <group ref={ring} position-y={0.32}>
      <mesh rotation-x={Math.PI / 2}><torusGeometry args={[2.2, 0.035, 12, 96]} /><Std c={p.color} glow={on ? 3 : 0.6} /></mesh>
      <mesh rotation-x={Math.PI / 2}><torusGeometry args={[1.85, 0.015, 8, 48, 4.5]} /><Std c={p.color} glow={on ? 2 : 0.3} /></mesh>
    </group>
    {on && <><pointLight position={[0, 3, 1.5]} color={p.color} intensity={25} /><Sparkles count={90} scale={[5, 4, 4]} position-y={2.2} size={3} color={p.color} /></>}
    <mesh position={[0, 4.4, 0]} visible={on || hover}><planeGeometry args={[4.6, 0.575]} /><meshBasicMaterial map={title} transparent toneMapped={false} /></mesh>
    {/* distant exhibits are not built */}
    {Math.abs(i - active) <= 1 && <Exhibit i={i} color={p.color} />}
  </group>
}

export function Scene({ active, zoom, lite, onPick }: { active: number; zoom: boolean; lite: boolean; onPick: (i: number) => void }) {
  const { camera, size } = useThree()
  const look = useRef(new THREE.Vector3(0, 2, 0)), lasers = useRef<THREE.Group>(null)
  useFrame(({ pointer, clock }, dt) => {
    const tall = size.width < size.height, x = active * GAP
    const z = zoom ? 6 : tall ? 15 : 9.5
    camera.position.set(THREE.MathUtils.damp(camera.position.x, x + pointer.x * 1.6, 3, dt), THREE.MathUtils.damp(camera.position.y, 3 + pointer.y, 3, dt), THREE.MathUtils.damp(camera.position.z, z, 3, dt))
    look.current.x = THREE.MathUtils.damp(look.current.x, x, 3.5, dt); camera.lookAt(look.current)
    lasers.current!.children.forEach((m, k) => { m.position.x = 18 + Math.sin(clock.elapsedTime * 0.3 + k * 2) * 20 })
  })
  return <>
    <color attach="background" args={['#03040b']} /><fog attach="fog" args={['#03040b', 12, 34]} />
    <hemisphereLight args={['#8fa8ff', '#0a0812', 0.5]} />
    <directionalLight position={[10, 12, 8]} intensity={0.8} />
    <mesh rotation-x={-Math.PI / 2} position-x={18}><planeGeometry args={[70, 34]} />
      {lite ? <Std c="#070a14" m={0.8} /> : <MeshReflectorMaterial resolution={512} mirror={0.6} blur={[300, 100]} mixBlur={1} mixStrength={7} color="#090c17" metalness={0.6} roughness={0.7} />}
    </mesh>
    {Array.from({ length: 12 }, (_, k) => <group key={k} position={[-9 + k * 5, 0, -6]}>
      <mesh position-y={4}><boxGeometry args={[0.6, 8, 0.8]} /><Std c="#0e111c" m={0.9} /></mesh>
      <mesh position={[0, 4, 0.42]}><boxGeometry args={[0.05, 8, 0.02]} /><Std c={k % 2 ? '#2f9bff' : '#9b4dff'} glow={2} /></mesh>
      <mesh position={[2.5, 3.5, -0.2]}><planeGeometry args={[4.4, 7]} /><meshStandardMaterial color="#1a2a55" transparent opacity={0.3} metalness={1} roughness={0.05} /></mesh>
      <mesh position={[0, 8, 3]}><boxGeometry args={[0.4, 0.3, 7]} /><Std c="#12151f" /></mesh>
    </group>)}
    <group ref={lasers}>{[0, 1, 2].map(k => <mesh key={k} position={[0, 0.02 + k * 0.001, 3 + k]}><boxGeometry args={[5, 0.01, 0.03]} /><Std c="#2ee6ff" glow={3} /></mesh>)}</group>
    {PROJECTS.map((p, i) => <Zone key={p.name} i={i} active={active} onPick={() => onPick(i)} />)}
    <Sparkles count={lite ? 80 : 300} scale={[50, 8, 14]} position={[18, 4, 0]} size={2} speed={0.3} color="#7fa8ff" />
  </>
}
