import { useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { RigidBody, CapsuleCollider, RapierRigidBody, useRapier } from '@react-three/rapier'
import { carState, keys, down, look, useGame } from './store'
import { follow } from './camera'
const target = new THREE.Vector3()

export function Player() {
  const body = useRef<RapierRigidBody>(null), model = useRef<THREE.Group>(null), legs = useRef<(THREE.Group | null)[]>([])
  const mode = useGame(s => s.mode), rap = useRapier()

  useFrame(({ camera, clock }, dt) => {
    const { mode, paused } = useGame.getState(), b = body.current
    if (paused) return
    if (keys.delete('KeyE')) {
      if (mode === 'drive' && Math.abs(carState.speed) < 3) { look.yaw += carState.yaw; useGame.setState({ mode: 'walk' }) }
      else if (mode === 'walk' && b && carState.pos.distanceTo(b.translation() as THREE.Vector3) < 4) { look.yaw = 0; useGame.setState({ mode: 'drive' }) }
      return
    }
    if (mode !== 'walk' || !b) return
    const f = +down('KeyW', 'ArrowUp') - +down('KeyS', 'ArrowDown'), s = +down('KeyA', 'ArrowLeft') - +down('KeyD', 'ArrowRight')
    const moving = f !== 0 || s !== 0, a = look.yaw + Math.atan2(s, f), v = moving ? 5 : 0
    b.setLinvel({ x: Math.sin(a) * v, y: b.linvel().y, z: Math.cos(a) * v }, true)
    if (moving) model.current!.rotation.y = a
    legs.current.forEach((l, i) => { if (l) l.rotation.x = moving ? Math.sin(clock.elapsedTime * 9 + i * Math.PI) * 0.6 : 0 })
    target.copy(b.translation() as THREE.Vector3).y += 0.8
    follow(camera, target, 0, 5, rap, b, dt)
  })

  if (mode !== 'walk') return null
  const p = carState.pos, side = carState.yaw
  return <RigidBody ref={body} colliders={false} lockRotations position={[p.x + Math.cos(side) * 2.2, p.y + 0.5, p.z - Math.sin(side) * 2.2]}>
    <CapsuleCollider args={[0.55, 0.35]} />
    <group ref={model}>
      <mesh position-y={0.2} castShadow><capsuleGeometry args={[0.28, 0.45, 6, 16]} /><meshStandardMaterial color="#2b4a6f" /></mesh>
      <mesh position-y={0.78} castShadow><sphereGeometry args={[0.18, 20, 16]} /><meshStandardMaterial color="#a8745a" /></mesh>
      {[-0.14, 0.14].map((x, i) => <group key={x} position={[x, -0.15, 0]} ref={g => { legs.current[i] = g }}>
        <mesh position-y={-0.37} castShadow><capsuleGeometry args={[0.11, 0.52, 4, 10]} /><meshStandardMaterial color="#222" /></mesh>
      </group>)}
    </group>
  </RigidBody>
}
