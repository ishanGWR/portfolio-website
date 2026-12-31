import { Suspense, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { RigidBody, CuboidCollider, RapierRigidBody, useBeforePhysicsStep } from '@react-three/rapier'
import { useStaticCar, CarName } from '../cars/models'
import { carState } from '../game/store'
import { Instances } from '../world/City'
import type { Spot } from '../world/layout'

const ROADS = [-175, -105, -35, 35, 105, 175]
// 0-8 z green, 8-10 z yellow, 10-18 x green, 18-20 x yellow
let clock = 0
const light = (axis: number) => { const t = (clock + axis * 10) % 20; return t < 8 ? 2 : t < 10 ? 1 : 0 } // 2 green, 1 yellow, 0 red

export function Traffic() {
  const cars = useMemo(() => Array.from({ length: 9 }, (_, i) => ({
    axis: i % 2, dir: i % 4 < 2 ? 1 : -1, road: ROADS[(i * 5) % 6], s: -170 + ((i * 113) % 340), v: 0,
    color: ['#d8d8d8', '#1d2733', '#7a1f1f', '#2f5d8a', '#c9a227'][i % 5],
  })), [])
  const bodies = useRef<(RapierRigidBody | null)[]>([])
  const pos = (c: typeof cars[0]) => c.axis === 0
    ? { x: c.road - c.dir * 3.5, y: 0.8, z: c.s } : { x: c.s, y: 0.8, z: c.road + c.dir * 3.5 }

  useBeforePhysicsStep(world => {
    const dt = world.timestep
    clock += dt
    cars.forEach((c, i) => {
      let gap = 1e3
      for (const r of ROADS) { // stop line is 11 m before each crossing
        const d = (r - c.s) * c.dir - 11
        if (d > -0.5 && light(c.axis) < 2) gap = Math.min(gap, d)
      }
      for (const o of cars) {
        const d = (o.s - c.s) * c.dir
        if (o !== c && o.axis === c.axis && o.road === c.road && o.dir === c.dir && d > 0) gap = Math.min(gap, d - 7)
      }
      const p = pos(c), dx = carState.pos.x - p.x, dz = carState.pos.z - p.z
      const ahead = (c.axis === 0 ? dz : dx) * c.dir, side = Math.abs(c.axis === 0 ? dx : dz)
      if (ahead > 0 && side < 3) gap = Math.min(gap, ahead - 7)
      const want = Math.min(11, Math.max(gap, 0) * 0.8)
      c.v += THREE.MathUtils.clamp(want - c.v, -14 * dt, 3 * dt)
      c.s += c.v * c.dir * dt
      const b = bodies.current[i]
      if (!b) return
      if (Math.abs(c.s) > 175) { c.s = -175 * c.dir; b.setTranslation(pos(c), true) }
      b.setNextKinematicTranslation(pos(c))
    })
  })

  return <>
    {cars.map((c, i) => <RigidBody key={i} ref={b => { bodies.current[i] = b }} type="kinematicPosition" colliders={false}
      position={[pos(c).x, 0.8, pos(c).z]} rotation={[0, c.axis === 0 ? (c.dir > 0 ? 0 : Math.PI) : c.dir * Math.PI / 2, 0]}>
      <CuboidCollider args={[0.95, 0.6, 2.2]} />
      <Suspense fallback={null}><Model name={(['slr', 'g500', 'g63'] as const)[i % 3]} /></Suspense>
    </RigidBody>)}
    <Signals />
  </>
}

function Model({ name }: { name: CarName }) {
  return <primitive object={useStaticCar(name)} position={[0, -0.8, 0]} />
}

function Signals() {
  const a = useMemo(() => {
    const spots = (ox: number, oz: number, y: number): Spot[] => ROADS.flatMap(x => ROADS.map(z => [x + ox, y, z + oz, 1] as Spot))
    return {
      pole: new THREE.CylinderGeometry(0.12, 0.16, 5, 8).translate(0, 2.5, 0),
      metal: new THREE.MeshStandardMaterial({ color: '#222', metalness: 0.7 }),
      ball: new THREE.SphereGeometry(0.3, 10, 8),
      poles: [spots(8, 8, 0), spots(-8, -8, 0)],
      // one set of three lamps per travel axis
      lamps: [0, 1].map(axis => [0, 1, 2].map(k => ({
        k, axis, spots: axis ? spots(-8, -8, 4 + k * 0.6) : spots(8, 8, 4 + k * 0.6),
        mat: new THREE.MeshStandardMaterial({ color: '#111', emissive: ['#ff2a1f', '#ffb000', '#20e060'][k] }),
      }))).flat(),
    }
  }, [])
  useFrame(() => a.lamps.forEach(l => { l.mat.emissiveIntensity = light(l.axis) === l.k ? 3 : 0.05 }))
  return <>
    {a.poles.map((s, i) => <Instances key={i} spots={s} geometry={a.pole} material={a.metal} />)}
    {a.lamps.map((l, i) => <Instances key={i} spots={l.spots} geometry={a.ball} material={l.mat} />)}
  </>
}
