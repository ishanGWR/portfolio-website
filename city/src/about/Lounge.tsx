import { useMemo } from 'react'
import * as THREE from 'three'
import { RoundedBox } from '@react-three/drei'

type P = [number, number, number]
const Std = ({ c, m = 0.3, r = 0.45, glow = 0 }: { c: string; m?: number; r?: number; glow?: number }) =>
  <meshStandardMaterial color={c} metalness={m} roughness={r} emissive={c} emissiveIntensity={glow} />
const Soft = ({ p, a, c = '#14151c', rad = 0.08 }: { p: P; a: P; c?: string; rad?: number }) =>
  <RoundedBox args={a} radius={rad} smoothness={4} position={p} castShadow receiveShadow><Std c={c} m={0.1} r={0.7} /></RoundedBox>
const Glow = ({ p, a, c }: { p: P; a: P; c: string }) => <mesh position={p}><boxGeometry args={a} /><Std c={c} glow={2.5} /></mesh>

function Plant({ p }: { p: P }) {
  const leaves = useMemo(() => Array.from({ length: 70 }, (_, i) => ({
    a: i * 2.4, h: 0.7 + (i % 14) * 0.085, r: 0.12 + (i % 5) * 0.07,
  })), [])
  return <group position={p}>
    <mesh position-y={0.3} castShadow><cylinderGeometry args={[0.3, 0.22, 0.6, 24]} /><Std c="#8a8f9c" m={1} r={0.3} /></mesh>
    {leaves.map((l, i) => <mesh key={i} position={[Math.cos(l.a) * l.r, l.h, Math.sin(l.a) * l.r]} rotation={[0.9, -l.a, 0.5]} scale={[0.07, 0.02, 0.28]} castShadow>
      <sphereGeometry args={[1, 8, 6]} /><Std c={i % 2 ? '#1f5c34' : '#2c7a45'} m={0} /></mesh>)}
  </group>
}

export function Lounge({ code }: { code: THREE.Texture }) {
  const sign = useMemo(() => {
    const c = document.createElement('canvas'); c.width = c.height = 512
    const g = c.getContext('2d')!; g.font = '600 92px system-ui'; g.textAlign = 'center'; g.fillStyle = '#7fc4ff'; g.shadowColor = '#2f7bff'; g.shadowBlur = 30
    ;['DREAM', 'CODE', 'CREATE'].forEach((w, i) => g.fillText(w, 256, 150 + i * 130))
    return new THREE.CanvasTexture(c)
  }, [])
  return <group>
    {/* sofa, coffee table and rug */}
    <group position={[1, 0, -1.2]}>
      <Soft p={[0, 0.35, 0]} a={[3.6, 0.45, 1.1]} /><Soft p={[0, 0.85, -0.45]} a={[3.6, 0.8, 0.28]} />
      {[-1.9, 1.9].map(x => <Soft key={x} p={[x, 0.55, 0]} a={[0.3, 0.8, 1.15]} />)}
      {[-1.2, 1.2].map(x => <Soft key={x} p={[x, 0.85, -0.2]} a={[0.7, 0.5, 0.2]} c="#22242f" rad={0.09} />)}
    </group>
    <Soft p={[1, 0.02, 0.2]} a={[5.4, 0.03, 3.6]} c="#17161d" rad={0.01} />
    <Soft p={[1, 0.3, 0.4]} a={[2.2, 0.22, 1]} c="#1b1e29" /><Glow p={[1, 0.24, 0.91]} a={[2.05, 0.035, 0.02]} c="#3d8bff" />
    <mesh position={[4, 0.35, 0.5]} scale={[1, 0.6, 1]} castShadow><sphereGeometry args={[0.65, 32, 24]} /><Std c="#1a1b23" m={0} r={0.9} /></mesh>
    {/* desk, three monitors and gaming chair */}
    <group position={[-3.6, 0, -2.6]} rotation-y={0.35}>
      <Soft p={[0, 0.85, 0]} a={[2.8, 0.1, 0.9]} />{[-1.3, 1.3].map(x => <Soft key={x} p={[x, 0.42, 0]} a={[0.12, 0.85, 0.8]} />)}
      <Glow p={[-1.3, 0.45, 0.42]} a={[0.04, 0.8, 0.02]} c="#3d8bff" />
      {[-0.92, 0, 0.92].map(x => <group key={x} position={[x, 1.35, -0.15]} rotation-y={-x * 0.25}>
        <Soft p={[0, 0, -0.03]} a={[0.9, 0.56, 0.04]} rad={0.015} /><mesh><planeGeometry args={[0.85, 0.51]} /><meshBasicMaterial map={code} /></mesh></group>)}
      <Soft p={[0.2, 0.62, 0.75]} a={[0.6, 0.12, 0.55]} /><Soft p={[0.2, 1.15, 1.02]} a={[0.55, 1, 0.14]} />
      <mesh position={[0.2, 0.3, 0.8]}><cylinderGeometry args={[0.05, 0.3, 0.55, 8]} /><Std c="#555b66" m={1} /></mesh>
    </group>
    {/* shelves, books and trophies */}
    <group position={[-4.6, 0, -4.6]}>
      {[2, 2.9, 3.8].map((y, row) => <group key={y}>
        <Soft p={[0, y, 0]} a={[2.8, 0.07, 0.4]} rad={0.01} /><Glow p={[0, y - 0.05, 0.18]} a={[2.7, 0.02, 0.02]} c="#ffb35c" />
        {Array.from({ length: 9 }, (_, i) => <Soft key={i} p={[-1.25 + i * 0.12, y + 0.26 - (i % 3) * 0.02, 0]} a={[0.09, 0.45 - (i % 3) * 0.04, 0.3]} c={['#38405a', '#5a3a4a', '#2c4c56'][(i + row) % 3]} rad={0.01} />)}
        {[0.35, 0.95].map(x => <group key={x} position={[x, y + 0.03, 0]}>
          <mesh position-y={0.3}><cylinderGeometry args={[0.14, 0.04, 0.22, 20]} /><Std c="#e0b040" m={1} r={0.2} /></mesh>
          <mesh position-y={0.1}><cylinderGeometry args={[0.03, 0.1, 0.2, 16]} /><Std c="#e0b040" m={1} r={0.2} /></mesh></group>)}
      </group>)}
    </group>
    <mesh position={[-2.4, 3.1, -4.7]}><planeGeometry args={[1.7, 1.7]} /><meshBasicMaterial map={sign} transparent toneMapped={false} /></mesh>
    {/* ring chandelier */}
    {[[1.2, 4.2, 0], [0.85, 3.8, 0.25], [0.6, 3.45, -0.2]].map(([r, y, t]) => <mesh key={y} position={[0.6, y, -1.8]} rotation={[1.5, t, 0]}>
      <torusGeometry args={[r, 0.035, 12, 80]} /><Std c="#ffe2b0" glow={2.2} /></mesh>)}
    {/* telescope */}
    <group position={[4.3, 0, -2.8]}>
      {[0, 2.1, 4.2].map(a => <mesh key={a} position={[Math.cos(a) * 0.25, 0.65, Math.sin(a) * 0.25]} rotation={[-Math.sin(a) * 0.35, 0, Math.cos(a) * 0.35]}><cylinderGeometry args={[0.02, 0.02, 1.4, 8]} /><Std c="#2b2f3a" m={1} /></mesh>)}
      <mesh position-y={1.4} rotation-z={1.35}><cylinderGeometry args={[0.1, 0.14, 0.9, 20]} /><Std c="#3a3f4d" m={1} r={0.25} /></mesh>
    </group>
    <Plant p={[-1.8, 0, -3.8]} /><Plant p={[5.3, 0, -1.4]} /><Plant p={[-5.6, 0, -0.8]} />
    {[-5, 5].map(x => <Glow key={x} p={[x, 4.9, -2]} a={[0.05, 0.05, 6]} c="#7a5bff" />)}
  </group>
}
