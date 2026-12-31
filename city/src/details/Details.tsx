import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { useStaticCar } from '../cars/models'
import { RigidBody, CuboidCollider, CylinderCollider } from '@react-three/rapier'
import { layout } from '../world/City'
import { canvas } from '../world/textures'

// park blocks: lake x=-70, fountain x=0, market x=70, petrol station x=140 (all z=-140)
const kept = layout.trees.filter(([x, , z]) => !(z < -105 && [-70, 0, 70, 140].some(c => Math.abs(x - c) < 20 && Math.abs(z + 140) < 20)))
layout.trees.splice(0, layout.trees.length, ...kept)

import { Scenery } from './Scenery'

type P = [number, number, number]
const Box = ({ p, a, c, m = 0.1 }: { p: P; a: P; c: string; m?: number }) =>
  <mesh position={p} castShadow receiveShadow><boxGeometry args={a} /><meshStandardMaterial color={c} metalness={m} roughness={0.5} /></mesh>
const Disc = ({ p, r, h, c, o = 1 }: { p: P; r: number; h: number; c: string; o?: number }) =>
  <mesh position={p} castShadow receiveShadow><cylinderGeometry args={[r, r, h, 48]} /><meshStandardMaterial color={c} transparent={o < 1} opacity={o} metalness={o < 1 ? 0.5 : 0.1} roughness={o < 1 ? 0.08 : 0.8} /></mesh>

function Fountain() {
  const drops = useRef<THREE.InstancedMesh>(null), o = useMemo(() => new THREE.Object3D(), [])
  useFrame(({ clock }) => {
    for (let i = 0; i < 200; i++) {
      const t = (clock.elapsedTime * 0.7 + i * 0.037) % 1, a = i * 2.4, r = t * 4
      o.position.set(Math.cos(a) * r, 3.2 + t * 8 - t * t * 11, Math.sin(a) * r); o.updateMatrix()
      drops.current!.setMatrixAt(i, o.matrix)
    }
    drops.current!.instanceMatrix.needsUpdate = true
  })
  return <group position={[0, 0.3, -140]}>
    <Disc p={[0, 0.4, 0]} r={6} h={0.8} c="#b9b4a8" /><Disc p={[0, 0.82, 0]} r={5.6} h={0.1} c="#3f93b5" o={0.8} />
    <Disc p={[0, 1.8, 0]} r={0.6} h={2.4} c="#b9b4a8" /><Disc p={[0, 3, 0]} r={1.8} h={0.3} c="#b9b4a8" />
    <instancedMesh ref={drops} args={[undefined, undefined, 200]} frustumCulled={false}><sphereGeometry args={[0.09, 6, 5]} /><meshStandardMaterial color="#d8f2ff" transparent opacity={0.8} /></instancedMesh>
  </group>
}

function ParkedCars() {
  const spots: [number, number][] = [[40.9, -72], [40.9, -58], [29.1, 52], [-29.1, -60], [110.9, 30], [-99.1, 44], [110.9, -40]]
  const slr = useStaticCar('slr'), g500 = useStaticCar('g500'), g63 = useStaticCar('g63')
  const cars = useMemo(() => spots.map((_, i) => [slr, g500, g63][i % 3].clone()), [slr, g500, g63])
  return <>{spots.map(([x, z], i) => <group key={i}>
    <primitive object={cars[i]} position={[x, 0, z]} />
    <CuboidCollider args={[1.05, 0.6, 2.35]} position={[x, 0.65, z]} />
  </group>)}</>
}

export function Details() {
  const sign = useMemo(() => canvas(g => {
    g.fillStyle = '#fff'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill()
    g.strokeStyle = '#c0261c'; g.lineWidth = 28; g.stroke()
    g.fillStyle = '#111'; g.font = 'bold 110px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('50', 128, 132)
  }), [])
  return <>
    <Fountain />
    <Scenery />
    {[0, 1, 2, 3, 4, 5].map(i => <group key={i} position={[58 + (i % 3) * 12, 0.3, i < 3 ? -148 : -132]}> {/* market */}
      <Box p={[0, 1, 0]} a={[5, 1, 2.4]} c="#8a5a32" />
      {[-2.4, 2.4].map(x => <Box key={x} p={[x, 1.6, 0]} a={[0.15, 3.2, 0.15]} c="#444" m={0.8} />)}
      {[0, 1, 2, 3, 4].map(k => <Box key={k} p={[-2.2 + k * 1.1, 3.3, 0]} a={[1.1, 0.15, 3.4]} c={k % 2 ? '#f2efe6' : ['#c0392b', '#1f6f69', '#d98c1f'][i % 3]} />)}
      {[-1.6, -0.5, 0.6, 1.7].map((x, k) => <mesh key={x} position={[x, 1.75, 0]} castShadow><icosahedronGeometry args={[0.35, 1]} /><meshStandardMaterial color={['#e67e22', '#c0392b', '#6a9a2d', '#f1c40f'][k]} /></mesh>)}
    </group>)}
    <group position={[140, 0.3, -140]}> {/* petrol station */}
      <Box p={[0, 0.05, 0]} a={[34, 0.1, 30]} c="#4a4c50" /><Box p={[0, 5.5, 4]} a={[22, 0.8, 12]} c="#e8e6e0" /><Box p={[0, 5.5, 10.1]} a={[22, 0.8, 0.2]} c="#c0261c" />
      {[-9, 9].map(x => <Box key={x} p={[x, 2.7, 4]} a={[0.6, 5.4, 0.6]} c="#aab2b8" m={0.8} />)}
      {[-4, 4].map(x => <group key={x}><Box p={[x, 1.1, 4]} a={[1, 2, 0.6]} c="#c0261c" /><Box p={[x, 1.6, 4.32]} a={[0.7, 0.5, 0.05]} c="#111" /></group>)}
      <Box p={[0, 2, -9]} a={[20, 4, 7]} c="#d8d5cd" /><Box p={[0, 1.8, -5.4]} a={[16, 2.6, 0.1]} c="#2e4a5c" m={0.9} />
    </group>
    {[-105, -35, 35, 105].flatMap(x => [-55, 15, 85].map(z => <group key={`${x},${z}`} position={[x - 8.2, 0, z]}>
      <Box p={[0, 1.5, 0]} a={[0.1, 3, 0.1]} c="#777" m={0.8} />
      <mesh position={[0, 3.4, 0]}><circleGeometry args={[0.6, 32]} /><meshStandardMaterial map={sign} side={THREE.DoubleSide} /></mesh>
      <Disc p={[0, 0.75, 4]} r={0.45} h={1.1} c="#2f5d46" />
    </group>))}
    <RigidBody type="fixed" colliders={false}>
      <ParkedCars />
      <CylinderCollider args={[1, 6]} position={[0, 1.2, -140]} />
      {[58, 70, 82].flatMap(x => [-148, -132].map(z => <CuboidCollider key={`${x},${z}`} args={[2.5, 1, 1.2]} position={[x, 1.3, z]} />))}
      <CuboidCollider args={[10, 2, 3.5]} position={[140, 2.3, -149]} />
      {[131, 136, 144, 149].map(x => <CuboidCollider key={x} args={[0.4, 2.5, 0.4]} position={[x, 2.8, -136]} />)}
    </RigidBody>
  </>
}
