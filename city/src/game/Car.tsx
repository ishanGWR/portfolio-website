import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import { RigidBody, CuboidCollider, RapierRigidBody, useRapier, useBeforePhysicsStep } from '@react-three/rapier'
import { carState, down, useGame } from './store'
import { follow } from './camera'
import { fit, url } from '../cars/models'

const q = new THREE.Quaternion(), fwd = new THREE.Vector3(), target = new THREE.Vector3()

export function Car() {
  const body = useRef<RapierRigidBody>(null), ctl = useRef<any>(null), steer = useRef(0)
  const wheels = useRef<(THREE.Group | null)[]>([]), tail = useRef<THREE.MeshStandardMaterial>(null)
  const rap = useRapier()
  const { scene } = useGLTF(url('gt3'))
  const car = useMemo(() => {
    const root = fit(scene, 'gt3')
    root.traverse(m => { m.castShadow = true; m.receiveShadow = true })
    const found: THREE.Object3D[] = []
    root.traverse(o => { if (/3DWheel.?(Front|Rear).?[LR]/i.test(o.name) && !/3DWheel/i.test(o.parent!.name)) found.push(o) })
    // put a pivot at the centre of each wheel so it can steer and spin
    const parts = found.map(o => {
      const box = new THREE.Box3().setFromObject(o), c = box.getCenter(new THREE.Vector3())
      const pivot = new THREE.Group(); pivot.position.copy(c); pivot.updateMatrixWorld()
      pivot.attach(o); pivot.position.set(0, 0, 0)
      return { pivot, c, r: (box.max.y - box.min.y) / 2 }
    }).sort((a, b) => Math.sign(b.c.z) - Math.sign(a.c.z) || a.c.x - b.c.x)
    const radius = parts[0]?.r || 0.36
    const spots = parts.length === 4 ? parts.map(p => [p.c.x, p.c.z]) : [[-0.85, 1.35], [0.85, 1.35], [-0.85, -1.35], [0.85, -1.35]]
    return { root, parts, radius, spots, y: -0.37 - radius }
  }, [scene])
  const WHEELS = car.spots

  useEffect(() => {
    const v = rap.world.createVehicleController(body.current!)
    v.setIndexForwardAxis = 2
    WHEELS.forEach(([x, z], i) => {
      v.addWheel({ x, y: -0.1, z }, { x: 0, y: -1, z: 0 }, { x: -1, y: 0, z: 0 }, 0.35, car.radius)
      v.setWheelSuspensionStiffness(i, 30); v.setWheelSuspensionCompression(i, 4)
      v.setWheelSuspensionRelaxation(i, 3); v.setWheelMaxSuspensionForce(i, 30000)
    })
    ctl.current = v
    return () => { rap.world.removeVehicleController(v); ctl.current = null }
  }, [rap, car])

  useBeforePhysicsStep(world => {
    const v = ctl.current, b = body.current
    if (!v || !b) return
    const driving = useGame.getState().mode === 'drive'
    fwd.set(0, 0, 1).applyQuaternion(q.copy(b.rotation() as THREE.Quaternion))
    const speed = fwd.dot(b.linvel() as THREE.Vector3)
    const gas = driving && down('KeyW', 'ArrowUp'), back = driving && down('KeyS', 'ArrowDown')
    const hand = !driving || down('Space'), braking = back && speed > 1
    const turn = driving ? +down('KeyA', 'ArrowLeft') - +down('KeyD', 'ArrowRight') : 0
    steer.current = THREE.MathUtils.lerp(steer.current, turn * 0.55 / (1 + Math.abs(speed) / 25), 0.12)
    const force = gas && speed < 40 ? 2600 : back && !braking && speed > -10 ? -1500 : 0
    WHEELS.forEach((_, i) => {
      v.setWheelSteering(i, i < 2 ? steer.current : 0)
      v.setWheelEngineForce(i, i > 1 ? force : 0)
      v.setWheelBrake(i, braking || (gas && speed < -1) ? 30 : hand && i > 1 ? 40 : gas || back ? 0 : 3)
      v.setWheelFrictionSlip(i, hand && driving && i > 1 ? 0.8 : 2.5)
    })
    v.updateVehicle(world.timestep, undefined, undefined, (c: any) => c.parent()?.handle !== b.handle)
    carState.speed = speed
    if (tail.current) tail.current.emissiveIntensity = braking || (driving && down('Space')) ? 4 : 0.4
    if (b.translation().y < -8 || (driving && down('KeyR')) || (Math.abs(speed) < 1 && new THREE.Vector3(0, 1, 0).applyQuaternion(b.rotation() as THREE.Quaternion).y < 0.2)) {
      const t = b.translation()
      b.setTranslation({ x: t.y < -8 ? 0 : t.x, y: 1.5, z: t.y < -8 ? 0 : t.z }, true)
      b.setRotation(q.setFromAxisAngle(target.set(0, 1, 0), carState.yaw), true)
      b.setLinvel({ x: 0, y: 0, z: 0 }, true); b.setAngvel({ x: 0, y: 0, z: 0 }, true)
    }
  })

  useFrame(({ camera }, dt) => {
    const b = body.current, v = ctl.current
    if (!b || !v) return
    carState.pos.copy(b.translation() as THREE.Vector3)
    fwd.set(0, 0, 1).applyQuaternion(q.copy(b.rotation() as THREE.Quaternion))
    carState.yaw = Math.atan2(fwd.x, fwd.z)
    wheels.current.forEach((w, i) => {
      if (!w) return
      w.position.y = -0.1 - (v.wheelSuspensionLength(i) ?? 0.35)
      w.rotation.set(v.wheelRotation(i) ?? 0, v.wheelSteering(i) ?? 0, 0, 'YXZ')
    })
    const el = document.getElementById('speed')
    if (el) el.textContent = `${Math.round(Math.abs(carState.speed) * 3.6)} km/h`
    if (useGame.getState().mode === 'drive')
      follow(camera, target.copy(carState.pos).setY(carState.pos.y + 1.2), carState.yaw, 9, rap, b, dt)
  })

  return <RigidBody ref={body} colliders={false} position={[31.5, 1.2, 0]} canSleep={false}>
    <CuboidCollider args={[0.95, 0.35, 2.2]} mass={1200} />
    <group position={[0, car.y, 0]}><primitive object={car.root} /></group>
    <mesh position={[0, car.y + 0.85, -2.37]}><boxGeometry args={[1.2, 0.04, 0.03]} /><meshStandardMaterial ref={tail} color="#500" emissive="#f00" /></mesh>
    {WHEELS.map(([x, z], i) => <group key={i} ref={g => { wheels.current[i] = g }} position={[x, -0.37, z]}>
      {car.parts[i] && <primitive object={car.parts[i].pivot} />}
    </group>)}
  </RigidBody>
}

useGLTF.preload(url('gt3'))
