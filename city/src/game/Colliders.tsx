import { useMemo } from 'react'
import * as THREE from 'three'
import { RigidBody, CuboidCollider, CylinderCollider } from '@react-three/rapier'
import { layout } from '../world/City'

// Solid boxes are read from the city geometry, so new buildings get collision too
export function Colliders() {
  const boxes = useMemo(() => [...layout.parts].flatMap(([name, list]) =>
    ['brick', 'stucco', 'glass', 'office', 'paving', 'sand'].includes(name) ? list.map(g => {
      g.computeBoundingBox()
      const b = g.boundingBox!
      return { c: b.getCenter(new THREE.Vector3()).toArray(), h: b.getSize(new THREE.Vector3()).multiplyScalar(0.5).toArray() }
    }) : []), [])
  return <RigidBody type="fixed" colliders={false}>
    <CuboidCollider args={[182, 1, 192.5]} position={[0, -1, -17.5]} />
    {boxes.map((b, i) => <CuboidCollider key={i} position={b.c} args={[b.h[0], Math.max(b.h[1], 0.02), b.h[2]]} />)}
    {[...layout.trees, ...layout.palms, ...layout.lamps].map(([x, y, z, s], i) =>
      <CylinderCollider key={'t' + i} args={[2 * s, 0.25 * s]} position={[x, y + 2 * s, z]} />)}
    {[-183, 183].map(x => <CuboidCollider key={x} args={[1, 5, 215]} position={[x, 4, 0]} />)}
    {[-211, 216].map(z => <CuboidCollider key={z} args={[183, 5, 1]} position={[0, 4, z]} />)}
  </RigidBody>
}
