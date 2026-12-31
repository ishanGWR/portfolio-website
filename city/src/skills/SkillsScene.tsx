import { useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { Float, MeshReflectorMaterial, RoundedBox, Sparkles, useCursor } from '@react-three/drei'
import { ZONES, spot } from './data'

type P = [number, number, number]
const Std = ({ c, glow = 0, m = 0.7, r = 0.3 }: { c: string; glow?: number; m?: number; r?: number }) =>
  <meshStandardMaterial color={c} emissive={c} emissiveIntensity={glow} metalness={m} roughness={r} />
function useText(lines: string[], color: string, w = 512, h = 512, bg = '') {
  return useMemo(() => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d')!
    if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = color; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6) }
    g.textAlign = 'center'; g.textBaseline = 'middle'
    const step = h / (lines.length + 1)
    lines.forEach((l, i) => { g.fillStyle = i ? '#dbe8ff' : color; g.font = `700 ${Math.min(step * 0.62, w / 9)}px system-ui`; g.fillText(l, w / 2, step * (i + 1), w - 30) })
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t
  }, [])
}
function Glyph({ text, color, position, scale = 0.8 }: { text: string; color: string; position: P; scale?: number }) {
  const map = useText([text], color, 256, 256)
  return <Float speed={3} floatIntensity={0.8} position={position}><sprite scale={scale * 1.6}><spriteMaterial map={map} transparent /></sprite></Float>
}
function Panel({ lines, color, position, size }: { lines: string[]; color: string; position: P; size: [number, number] }) {
  const map = useText(lines, color, 512, Math.round(512 * size[1] / size[0]), '#081126')
  return <mesh position={position}><planeGeometry args={size} /><meshBasicMaterial map={map} side={THREE.DoubleSide} /></mesh>
}
const Ball = ({ p, c, s = 0.12 }: { p: P; c: string; s?: number }) => <mesh position={p}><sphereGeometry args={[s, 16, 12]} /><Std c={c} glow={2} /></mesh>
const Lines = ({ pts, color }: { pts: THREE.Vector3[]; color: string }) => {
  const geo = useMemo(() => new THREE.BufferGeometry().setFromPoints(pts), [])
  return <lineSegments geometry={geo}><lineBasicMaterial color={color} transparent opacity={0.5} toneMapped={false} /></lineSegments>
}
function makeNet(n: number, r: number) {
  const pts = Array.from({ length: n }, () => new THREE.Vector3().randomDirection().multiplyScalar(r * (0.6 + Math.random() * 0.4)))
  return { pts, links: pts.flatMap(a => pts.filter(b => a !== b && a.distanceTo(b) < r * 0.6).flatMap(b => [a, b])) }
}

function Objects({ i, c }: { i: number; c: string }) {
  const net = useMemo(() => makeNet(45, 1.2), [])
  if (i === 0) return <>
    {[-1.3, 1.3].map(x => <Panel key={x} position={[x, 1.6, 0.2]} size={[1.2, 0.8]} color={c} lines={['● ● ●', '<header/>', '<main/>']} />)}
    {['HTML', 'CSS', 'JS'].map((t, k) => <Glyph key={t} text={t} color={['#ff7a45', '#4aa3ff', '#ffd94a'][k]} position={[(k - 1) * 1.1, 2.7, 0.6]} />)}
    {[0, 1.05, 2.1].map(a => <mesh key={a} position={[0, 1.6, 0.6]} rotation={[1.2, a, 0]}><torusGeometry args={[0.55, 0.025, 8, 64]} /><Std c="#61dafb" glow={2} /></mesh>)}
    <Ball p={[0, 1.6, 0.6]} c="#61dafb" />
  </>
  if (i === 1) return <>
    <Panel position={[0, 2, -0.2]} size={[2.6, 1.5]} color={c} lines={['$ terminal', '>>> def build(idea):', '...     return project', '>>> build("portfolio")']} />
    {['#3776ab', '#ffd343'].map((col, k) => <mesh key={col} position={[-1.6 + k * 0.25, 1.4 - k * 0.2, 0.8]} rotation-z={k * Math.PI}><torusGeometry args={[0.35, 0.14, 16, 48, 4.4]} /><Std c={col} glow={0.6} /></mesh>)}
    {['{ }', '( )', '=>'].map((t, k) => <Glyph key={t} text={t} color={c} position={[1.5, 1 + k * 0.8, 0.6]} scale={0.5} />)}
  </>
  if (i === 2) return <>
    <mesh position={[-1.1, 2, 0.3]}><torusKnotGeometry args={[0.42, 0.13, 128, 16]} /><Std c={c} glow={0.4} m={1} r={0.15} /></mesh>
    <mesh position={[1.1, 2.3, 0.2]}><icosahedronGeometry args={[0.6, 1]} /><meshBasicMaterial color="#4ae8ff" wireframe /></mesh>
    {Array.from({ length: 12 }, (_, k) => { const h = 0.3 + (k * 7 % 5) * 0.22; return <mesh key={k} position={[-0.7 + (k % 4) * 0.45, 0.45 + h / 2, -0.4 + Math.floor(k / 4) * 0.45]} castShadow><boxGeometry args={[0.28, h, 0.28]} /><Std c="#6f5bd6" glow={0.25} /></mesh> })}
  </>
  if (i === 3) return <>
    <group position-y={2}>
      {[-0.3, 0.3].map(x => <mesh key={x} position-x={x} scale={[0.75, 0.9, 1.15]}><icosahedronGeometry args={[0.6, 3]} /><meshBasicMaterial color={c} wireframe toneMapped={false} /></mesh>)}
      <Lines pts={net.links} color={c} />{net.pts.map((p, k) => <Ball key={k} p={p.toArray()} c={c} s={0.035} />)}
    </group>
    <Glyph text="ƒ(x)" color={c} position={[1.8, 2.6, 0]} /><Glyph text="∑" color={c} position={[-1.8, 1.4, 0]} />
  </>
  if (i === 4) return <>
    <group position={[-0.8, 0.9, 0.5]}>
      <RoundedBox args={[1.3, 0.07, 0.85]} radius={0.03}><Std c="#3a4254" m={1} /></RoundedBox>
      <Panel position={[0, 0.45, -0.45]} size={[1.25, 0.8]} color={c} lines={['VS Code', 'git commit', 'git push']} />
    </group>
    <group position={[0.6, 1.2, 0]}>
      <Lines color={c} pts={[[0, 0, 0, 0, 1.8, 0], [0, 0.4, 0, 0.8, 0.8, 0], [0.8, 0.8, 0, 0.8, 1.4, 0], [0.8, 1.4, 0, 0, 1.8, 0]].flatMap(v => [new THREE.Vector3(v[0], v[1], v[2]), new THREE.Vector3(v[3], v[4], v[5])])} />
      {[[0, 0], [0, 0.4], [0, 1.1], [0, 1.8], [0.8, 0.8], [0.8, 1.4]].map(([x, y]) => <Ball key={`${x}${y}`} p={[x, y, 0]} c={x ? '#ff9a3c' : c} />)}
    </group>
  </>
  return <>
    <mesh position={[0, 2.1, 0.5]}><extrudeGeometry args={[new THREE.Shape().moveTo(0, 0.85).lineTo(0.7, 0.55).quadraticCurveTo(0.65, -0.45, 0, -0.85).quadraticCurveTo(-0.65, -0.45, -0.7, 0.55).closePath(), { depth: 0.12, bevelSize: 0.05, bevelThickness: 0.05 }]} /><meshStandardMaterial color={c} emissive={c} emissiveIntensity={0.8} transparent opacity={0.65} metalness={0.8} roughness={0.15} /></mesh>
    <mesh position={[-1.6, 2.2, -0.2]}><sphereGeometry args={[0.6, 20, 14]} /><meshBasicMaterial color="#38d9ff" wireframe /></mesh>
    <group position={[1.6, 2, -0.2]}><Lines pts={net.links} color={c} />{net.pts.slice(0, 18).map((p, k) => <Ball key={k} p={p.toArray()} c={c} s={0.05} />)}</group>
    {Array.from({ length: 9 }, (_, k) => <mesh key={k} position={[-1.2 + k * 0.3, 0.75 + (k % 2) * 0.12, 1.3]}><boxGeometry args={[0.24, 0.5, 0.08]} /><Std c={k % 3 ? '#0f5c46' : '#1f8fae'} glow={0.9} /></mesh>)}
    <Panel position={[0, 0.9, 0.9]} size={[1.5, 0.6]} color={c} lines={['MONITORING', '> network: secure']} />
  </>
}

function Zone({ i, on, onPick }: { i: number; on: boolean; onPick: () => void }) {
  const z = ZONES[i], move = useRef<THREE.Group>(null), ring = useRef<THREE.Mesh>(null), [hover, setHover] = useState(false)
  const lit = on || hover
  useCursor(hover)
  useFrame(({ clock }, dt) => {
    ring.current!.rotation.z += dt * (lit ? 1 : 0.15)
    move.current!.position.y = Math.sin(clock.elapsedTime * 1.2 + i) * 0.06
  })
  return <group position={spot(i)} rotation-y={(i * 60 + 210) * Math.PI / 180} onClick={e => { e.stopPropagation(); onPick() }} onPointerOver={e => { e.stopPropagation(); setHover(true) }} onPointerOut={() => setHover(false)}>
    <mesh position-y={0.18} receiveShadow castShadow><cylinderGeometry args={[2.6, 2.8, 0.36, 6]} /><Std c="#10141f" m={0.9} /></mesh>
    <mesh ref={ring} position-y={0.38} rotation-x={Math.PI / 2}><torusGeometry args={[2.35, 0.04, 8, 90, 5.6]} /><Std c={z.color} glow={lit ? 3 : 0.7} /></mesh>
    <group ref={move}><Objects i={i} c={z.color} /></group>
    <Panel position={[0, 3.3 + z.skills.length * 0.11, -1.4]} size={[3, 0.5 + z.skills.length * 0.23]} color={z.color} lines={[z.name, ...z.skills]} />
    {[-2.4, 2.4].map(x => <mesh key={x} position={[x, 2.2, -1.5]}><boxGeometry args={[0.14, 4.4, 0.14]} /><Std c={z.color} glow={lit ? 1.8 : 0.4} /></mesh>)}
    {lit && <><pointLight position={[0, 3, 2]} color={z.color} intensity={20} /><Sparkles count={60} scale={[5, 4, 4]} position-y={2.2} size={3} color={z.color} /></>}
  </group>
}

function Matrix() {
  const rings = useRef<THREE.Group>(null), core = useRef<THREE.Group>(null), data = useRef<THREE.Group>(null)
  const net = useMemo(() => makeNet(60, 2), [])
  const title = useText(['SKILL MATRIX'], '#8fe8ff', 1024, 160)
  useFrame(({ clock }, dt) => {
    core.current!.rotation.y += dt * 0.25
    rings.current!.children.forEach((r, k) => { r.rotation.x += dt * (0.15 + k * 0.08); r.rotation.y += dt * 0.1 })
    data.current!.children.forEach((d, k) => { const t = (clock.elapsedTime * 0.25 + k * 0.137) % 1; d.position.fromArray(spot(k % 6, 2 + t * 7)); d.position.y = 0.1 })
  })
  return <>
    <group position-y={4}>
      <group ref={core}>
        <Lines pts={net.links} color="#5aa9ff" />{net.pts.map((p, k) => <Ball key={k} p={p.toArray()} c={k % 3 ? '#4ae8ff' : '#c35bff'} s={0.045} />)}
        {['</>', '{ }', 'AI', '3D', '#', '01'].map((t, k) => <Glyph key={t} text={t} color="#bfe9ff" position={[Math.sin(k * 1.05) * 1.4, (k % 3 - 1) * 0.8, Math.cos(k * 1.05) * 1.4]} scale={0.45} />)}
      </group>
      <mesh><sphereGeometry args={[2.3, 48, 32]} /><meshStandardMaterial color="#7fc4ff" transparent opacity={0.1} metalness={1} roughness={0.03} depthWrite={false} /></mesh>
      <group ref={rings}>{[2.6, 2.9, 3.2].map((r, k) => <mesh key={r} rotation={[k, k * 0.7, 0]}><torusGeometry args={[r, 0.025, 8, 128]} /><Std c={k % 2 ? '#c35bff' : '#2ea8ff'} glow={2} /></mesh>)}</group>
      <mesh position-y={3.6}><planeGeometry args={[5, 0.8]} /><meshBasicMaterial map={title} transparent side={THREE.DoubleSide} /></mesh>
      <Sparkles count={120} scale={3.5} size={2} color="#9fe8ff" />
    </group>
    <mesh position-y={0.4}><cylinderGeometry args={[1.6, 2.3, 0.8, 32]} /><Std c="#141a28" m={1} /></mesh>
    <group ref={data}>{Array.from({ length: 36 }, (_, k) => <mesh key={k}><sphereGeometry args={[0.06, 8, 6]} /><Std c={ZONES[k % 6].color} glow={3} /></mesh>)}</group>
  </>
}

export function SkillsScene({ zone, lite, onPick }: { zone: number | null; lite: boolean; onPick: (i: number) => void }) {
  const { camera, size } = useThree()
  const look = useRef(new THREE.Vector3(0, 3, 0)), want = useMemo(() => new THREE.Vector3(), []), aim = useMemo(() => new THREE.Vector3(), [])
  useFrame(({ pointer }, dt) => {
    const tall = size.width < size.height
    if (zone === null) { want.set(pointer.x * 3, 11 + pointer.y, tall ? 44 : 25); aim.set(0, 2.5, 0) }
    else { want.fromArray(spot(zone, tall ? -3 : 3.5)).setY(3.4 + pointer.y * 0.5); want.x += pointer.x; aim.fromArray(spot(zone)).setY(2.6) }
    const k = 1 - Math.exp(-1.8 * dt)
    camera.position.lerp(want, k); look.current.lerp(aim, k * 1.4); camera.lookAt(look.current)
  })
  return <>
    <color attach="background" args={['#03050d']} /><fog attach="fog" args={['#03050d', 25, 65]} />
    <hemisphereLight args={['#9fb4ff', '#0a0912', 0.6]} />
    <directionalLight position={[8, 18, 10]} intensity={1} castShadow={!lite} shadow-camera-left={-20} shadow-camera-right={20} shadow-camera-top={20} shadow-camera-bottom={-20} />
    <mesh rotation-x={-Math.PI / 2} receiveShadow><circleGeometry args={[22, 64]} />
      {lite ? <Std c="#070a14" m={0.8} /> : <MeshReflectorMaterial resolution={512} mirror={0.6} blur={[300, 100]} mixBlur={1} mixStrength={6} color="#090d18" metalness={0.6} roughness={0.7} />}
    </mesh>
    {/* walls, ceiling beams and light rings, open at the entrance */}
    {Array.from({ length: 24 }, (_, k) => { const a = k / 24 * Math.PI * 2; if (Math.cos(a) > 0.85) return null
      return <group key={k} position={[Math.sin(a) * 18, 0, Math.cos(a) * 18]} rotation-y={a + Math.PI}>
        <mesh position-y={5}><boxGeometry args={[4.6, 10, 0.5]} /><Std c="#0c101c" m={0.9} r={0.4} /></mesh>
        <mesh position={[0, 5, 0.3]}><boxGeometry args={[0.07, 9, 0.03]} /><Std c={k % 2 ? '#2ea8ff' : '#8b4dff'} glow={2} /></mesh>
        <mesh position={[0, 3, 0.3]}><boxGeometry args={[3.6, 0.04, 0.03]} /><Std c="#1d6c8f" glow={1.5} /></mesh>
        <mesh position={[0, 10, 3]}><boxGeometry args={[0.35, 0.4, 7]} /><Std c="#12172a" /></mesh>
      </group> })}
    {[5, 12, 17].map(r => <mesh key={r} position-y={10.3} rotation-x={Math.PI / 2}><torusGeometry args={[r, 0.08, 8, 128]} /><Std c="#3d7bff" glow={1.6} /></mesh>)}
    <Matrix />
    {ZONES.map((z, i) => <Zone key={z.name} i={i} on={zone === i} onPick={() => onPick(i)} />)}
    <Sparkles count={lite ? 80 : 300} scale={[34, 10, 34]} position-y={5} size={2} speed={0.3} color="#7fa8ff" />
  </>
}
