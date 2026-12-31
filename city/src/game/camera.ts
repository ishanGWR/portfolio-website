import * as THREE from 'three'
import type { RapierRigidBody, useRapier } from '@react-three/rapier'
import { look } from './store'
const dir = new THREE.Vector3(), want = new THREE.Vector3()
type Rap = ReturnType<typeof useRapier>

export function follow(camera: THREE.Camera, target: THREE.Vector3, yaw: number, dist: number, rap: Rap, self: RapierRigidBody, dt: number) {
  const a = yaw + look.yaw
  dir.set(-Math.sin(a) * Math.cos(look.pitch), Math.sin(look.pitch), -Math.cos(a) * Math.cos(look.pitch))
  const ray = new rap.rapier.Ray(target, dir)
  const hit = rap.world.castRay(ray, dist, true, undefined, undefined, undefined, self)
  want.copy(target).addScaledVector(dir, hit ? Math.max(hit.timeOfImpact - 0.3, 0.5) : dist)
  camera.position.lerp(want, 1 - Math.exp(-8 * dt))
  camera.lookAt(target)
}
