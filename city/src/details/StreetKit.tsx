import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { RigidBody, CylinderCollider } from '@react-three/rapier'
import { layout, Instances } from '../world/City'
import { useStaticCar as useModel } from '../cars/models'
import type { Spot } from '../world/layout'

// take over the old lamp positions so the old poles are no longer drawn
const lamps = layout.lamps.splice(0, layout.lamps.length)
const ROADS = [-175, -105, -35, 35, 105, 175]
const signals: Spot[] = ROADS.flatMap(x => ROADS.flatMap(z => [[x + 8, 0, z + 8, 1], [x - 8, 0, z - 8, 1]] as Spot[]))

function Many({ mesh, spots }: { mesh: THREE.Mesh; spots: Spot[] }) {
  const ref = useRef<THREE.InstancedMesh>(null)
  useLayoutEffect(() => {
    const m = new THREE.Matrix4()
    spots.forEach(([x, y, z], i) => ref.current!.setMatrixAt(i, m.makeTranslation(x, y, z)))
    ref.current!.instanceMatrix.needsUpdate = true
    ref.current!.computeBoundingSphere()
  }, [spots])
  return <instancedMesh ref={ref} args={[mesh.geometry, mesh.material, spots.length]} receiveShadow />
}

export function StreetKit() {
  const lamp = useModel('lamp'), signal = useModel('signal')
  const glow = useMemo(() => ({
    geometry: new THREE.SphereGeometry(0.22, 10, 8).translate(0, 6.6, 0),
    material: new THREE.MeshStandardMaterial({ color: '#fff3d0', emissive: '#ffd58a' }),
  }), [])
  return <>
    {lamp.children.map(m => <Many key={m.uuid} mesh={m as THREE.Mesh} spots={lamps} />)}
    {signal.children.map(m => <Many key={m.uuid} mesh={m as THREE.Mesh} spots={signals} />)}
    <Instances spots={lamps} geometry={glow.geometry} material={glow.material} />
    <RigidBody type="fixed" colliders={false}>
      {lamps.map(([x, y, z], i) => <CylinderCollider key={i} args={[2, 0.2]} position={[x, y + 2, z]} />)}
    </RigidBody>
  </>
}
