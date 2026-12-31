import * as THREE from 'three'
import { layout } from '../world/City'

// lot centres; every entrance faces +z, towards the nearest sidewalk
export const SITES: Record<string, [number, number]> = {
  about: [-127, 13], projects: [127, 13],
  skills: [-57, -57], experience: [83, -57], contact: [0, 134],
}
export const door = (id: string) => [SITES[id][0], SITES[id][1] + 9]

// remove the old buildings and trees from those lots (runs before the city is built)
const taken = (x: number, z: number) => Object.values(SITES).some(([a, b]) => Math.abs(x - a) < 12.5 && Math.abs(z - b) < 12.5)
const c = new THREE.Vector3()
for (const [name, list] of layout.parts) layout.parts.set(name, list.filter(g => {
  g.computeBoundingBox(); g.boundingBox!.getCenter(c)
  return !taken(c.x, c.z)
}))
for (const list of [layout.trees, layout.palms]) list.splice(0, list.length, ...list.filter(([x, , z]) => !taken(x, z)))
