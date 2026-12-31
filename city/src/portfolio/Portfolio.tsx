import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { RigidBody, CuboidCollider, useRapier } from '@react-three/rapier'
import { canvas } from '../world/textures'
import { carState, useGame } from '../game/store'
import { SECTIONS } from './content'
import { usePortfolio } from './state'
import { SITES, door } from './sites'

type P = [number, number, number]
const Mat = ({ c, glow = 0, metal = 0.2, rough = 0.6 }: { c: string; glow?: number; metal?: number; rough?: number }) =>
  <meshStandardMaterial color={c} emissive={c} emissiveIntensity={glow} metalness={metal} roughness={rough} />
const Box = ({ p, a, c, ...m }: { p: P; a: P; c: string; glow?: number; metal?: number; rough?: number }) =>
  <mesh position={p} castShadow receiveShadow><boxGeometry args={a} /><Mat c={c} {...m} /></mesh>
const Cyl = ({ p, r, h, c, top = r, seg = 40, ...m }: { p: P; r: number; h: number; c: string; top?: number; seg?: number; glow?: number; metal?: number; rough?: number }) =>
  <mesh position={p} castShadow receiveShadow><cylinderGeometry args={[top, r, h, seg]} /><Mat c={c} {...m} /></mesh>

function Building({ id, color }: { id: string; color: string }) {
  const spin = useRef<THREE.Group>(null)
  useFrame((_, dt) => { if (spin.current) spin.current.rotation.y += dt * 0.6 })
  switch (id) {
    case 'profile': return <> {/* round glass tower with a halo */}
      <Cyl p={[0, 9, 0]} r={6} h={18} c="#5f93ad" metal={0.9} rough={0.1} />
      {[3, 6, 9, 12, 15, 18].map(y => <Cyl key={y} p={[0, y, 0]} r={6.25} h={0.3} c="#e8e6e0" />)}
      <group ref={spin} position={[0, 21, 0]}><mesh rotation-x={1.25}><torusGeometry args={[4, 0.25, 12, 64]} /><Mat c={color} glow={2} /></mesh></group>
    </>
    case 'about': return <> {/* timber house */}
      <Box p={[0, 3, 0]} a={[12, 6, 10]} c="#d9b98a" />
      <mesh position={[0, 8.5, 0]} rotation-y={Math.PI / 4} castShadow><coneGeometry args={[9.5, 5, 4]} /><Mat c="#8c3b2e" /></mesh>
      <Box p={[3.5, 9, -2]} a={[1.4, 4, 1.4]} c="#7a5446" />
      {[-3.5, 3.5].map(x => <Box key={x} p={[x, 3.2, 5.05]} a={[2.4, 2.2, 0.1]} c={color} glow={0.6} />)}
    </>
    case 'projects': return <> {/* domed showroom */}
      <Cyl p={[0, 0.6, 0]} r={7.5} h={1.2} c="#2b2f34" metal={0.7} />
      <mesh position-y={1.2}><sphereGeometry args={[7, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#9fd8ff" transparent opacity={0.3} metalness={0.8} roughness={0.05} depthWrite={false} /></mesh>
      <group ref={spin} position-y={3.5}>{[0, 1, 2, 3].map(i => <mesh key={i} position={[Math.cos(i * 1.57) * 3.5, 0, Math.sin(i * 1.57) * 3.5]}><torusKnotGeometry args={[0.7, 0.22, 96, 12]} /><Mat c={color} glow={0.8} metal={0.7} rough={0.2} /></mesh>)}</group>
    </>
    case 'skills': return <> {/* tech lab with silos and an atom */}
      <Box p={[0, 3, 0]} a={[10, 6, 9]} c="#e4e8ea" />
      <Box p={[0, 3.5, 4.55]} a={[9, 1.2, 0.1]} c={color} glow={1.5} />
      {[-6, 6].map(x => <Cyl key={x} p={[x, 5, -1]} r={1.6} h={10} c="#aab2b8" metal={0.8} rough={0.3} />)}
      <group ref={spin} position={[0, 10, 0]}>
        {[0, 1, 2].map(i => <mesh key={i} rotation={[i * 1.05, i * 0.6, 0]}><torusGeometry args={[3, 0.1, 8, 64]} /><Mat c={color} glow={2} /></mesh>)}
        <mesh><icosahedronGeometry args={[1, 1]} /><Mat c={color} glow={1} /></mesh>
      </group>
    </>
    case 'experience': return <> {/* stepped corporate tower */}
      {[[13, 10, 0], [10, 9, 10], [7, 8, 19]].map(([w, h, y]) => <group key={y}>
        <Box p={[0, y + h / 2, 0]} a={[w, h, w]} c="#28475c" metal={0.9} rough={0.15} />
        <Box p={[0, y + h, 0]} a={[w + 0.6, 0.4, w + 0.6]} c={color} glow={0.8} />
        {[-0.3, 0, 0.3].map(k => <Box key={k} p={[w * k, y + h / 2, w / 2 + 0.1]} a={[0.25, h, 0.2]} c="#d8d5cd" />)}
      </group>)}
      <Cyl p={[0, 30, 0]} r={0.15} h={6} c="#ccc" metal={1} />
    </>
    default: return <> {/* lighthouse on the beach */}
      {[0, 1, 2, 3, 4].map(i => <Cyl key={i} p={[0, 2 + i * 4, 0]} r={4 - i * 0.4} top={3.6 - i * 0.4} h={4} c={i % 2 ? '#c0392b' : '#f4f1ea'} />)}
      <Cyl p={[0, 21.5, 0]} r={2} h={3} c="#fff1b0" glow={1.5} />
      <mesh position-y={24} castShadow><coneGeometry args={[2.8, 2, 32]} /><Mat c="#2b2f34" metal={0.6} /></mesh>
      <group ref={spin} position-y={21.5}><Box p={[7, 0, 0]} a={[12, 0.3, 0.3]} c={color} glow={2} /></group>
    </>
  }
}

function Site({ s }: { s: typeof SECTIONS[number] }) {
  const sign = useMemo(() => canvas(g => {
    g.fillStyle = '#0d1117'; g.fillRect(0, 0, 512, 512); g.strokeStyle = s.color; g.lineWidth = 20; g.strokeRect(10, 10, 492, 492)
    g.fillStyle = '#fff'; g.font = 'bold 120px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'
    g.save(); g.translate(256, 256); g.scale(0.55, 2); g.fillText(s.title.toUpperCase(), 0, 0, 820); g.restore()
  }, 512), [s])
  const [x, z] = SITES[s.id]
  return <group position={[x, 0.2, z]}>
    <Building id={s.id} color={s.color} />
    {/* entrance sign and glowing doorstep */}
    <mesh position={[0, 4.6, 7.8]}><planeGeometry args={[8, 2]} /><meshBasicMaterial map={sign} side={THREE.DoubleSide} /></mesh>
    {[-4.2, 4.2].map(px => <Box key={px} p={[px, 2.8, 7.8]} a={[0.25, 5.6, 0.25]} c="#888" metal={0.9} />)}
    <mesh position={[0, 0.1, 9]} rotation-x={-Math.PI / 2}><ringGeometry args={[1.6, 2.1, 48]} /><Mat c={s.color} glow={2} /></mesh>
  </group>
}

export function Portfolio() {
  const { world } = useRapier()
  const pos = useMemo(() => new THREE.Vector3(), [])
  useFrame(() => {
    pos.copy(carState.pos)
    if (useGame.getState().mode === 'walk') world.forEachRigidBody(b => {
      const t = b.translation()
      if (b.isDynamic() && carState.pos.distanceTo(t as THREE.Vector3) > 0.5) pos.copy(t as THREE.Vector3)
    })
    const near = SECTIONS.find(s => Math.hypot(pos.x - door(s.id)[0], pos.z - door(s.id)[1]) < 7)?.id ?? null
    if (near !== usePortfolio.getState().near) usePortfolio.setState({ near })
    const dot = document.getElementById('me')
    if (dot) { dot.setAttribute('cx', String(pos.x)); dot.setAttribute('cy', String(pos.z)) }
  })
  return <>
    {SECTIONS.map(s => <Site key={s.id} s={s} />)}
    <RigidBody type="fixed" colliders={false}>
      {SECTIONS.map(s => <CuboidCollider key={s.id} args={[6, 5, 5]} position={[SITES[s.id][0], 5, SITES[s.id][1]]} />)}
    </RigidBody>
  </>
}
