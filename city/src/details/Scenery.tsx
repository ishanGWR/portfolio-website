import { RigidBody, CuboidCollider } from '@react-three/rapier'
import { layout } from '../world/City'
import { useStaticCar as useModel, CarName } from '../cars/models'

import { StreetKit } from './StreetKit'

type Spot = { name: CarName; x: number; z: number; solid?: [number, number, number] }
// one model per city block; "solid" is a simple box collider for very detailed models
const PLACES: Spot[] = [
  { name: 'mansion', x: -70, z: -140 },

  { name: 'torre', x: -70, z: 0 },
  { name: 'highrise', x: 70, z: 0 },
  { name: 'highrise', x: 140, z: -70 },
]

// clear the old shapes and trees from those blocks, but keep the ground
const inside = (x: number, z: number, r: number) => PLACES.some(p => Math.abs(x - p.x) < r && Math.abs(z - p.z) < r)
const ground = ['asphalt', 'paving', 'grass', 'sand', 'paint', 'yellow']
for (const [mat, list] of layout.parts) if (!ground.includes(mat)) layout.parts.set(mat, list.filter(g => {
  g.computeBoundingBox()
  const b = g.boundingBox!
  return !inside((b.min.x + b.max.x) / 2, (b.min.z + b.max.z) / 2, 27)
}))
layout.trees.splice(0, layout.trees.length, ...layout.trees.filter(([x, , z]) => !inside(x, z, 25)))

function Place({ name, x, z, solid }: Spot) {
  const model = useModel(name)
  return <RigidBody type="fixed" colliders={solid ? false : 'trimesh'} position={[x, 0.25, z]}>
    <primitive object={model} />
    {solid && <CuboidCollider args={solid} position={[0, solid[1], 0]} />}
  </RigidBody>
}
export const Scenery = () => <><StreetKit />{PLACES.map((p, i) => <Place key={i} {...p} />)}</>
