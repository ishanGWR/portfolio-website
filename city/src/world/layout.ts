import * as THREE from 'three'
import { rand, MatName } from './textures'

export type Spot = [number, number, number, number] // x, y, z, scale
export const STEP = 70, ROAD = 14, BLOCK = STEP - ROAD

export function buildLayout() {
  const parts = new Map<MatName, THREE.BufferGeometry[]>()
  const trees: Spot[] = [], palms: Spot[] = [], lamps: Spot[] = [], benches: Spot[] = []
  const add = (m: MatName, g: THREE.BufferGeometry) => { if (!parts.has(m)) parts.set(m, []); parts.get(m)!.push(g) }
  // UVs are scaled by face size so textures keep real-world proportions
  const box = (m: MatName, x: number, y: number, z: number, w: number, h: number, d: number, tile = 12) => {
    const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv
    const faces = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]
    for (let i = 0; i < 24; i++) { const [a, b] = faces[i >> 2]; uv.setXY(i, uv.getX(i) * a / tile, uv.getY(i) * b / tile) }
    add(m, g.translate(x, y + h / 2, z))
  }
  const tower = (m: MatName, x: number, z: number, w: number, h: number) => {
    let y = 0
    for (const [s, part] of [[1, 0.6], [0.78, 0.28], [0.55, 0.12]]) {
      box(m, x, y, z, w * s, h * part, w * s); y += h * part
      box('trim', x, y, z, w * s + 0.8, 0.5, w * s + 0.8)
    }
    box('dark', x, y, z, 3, 2, 3); box('dark', x, y + 2, z, 0.2, 8, 0.2)
  }
  const house = (x: number, z: number) => {
    box('stucco', x, 0, z, 11, 6.5, 9)
    const r = new THREE.ConeGeometry(8, 3.5, 4).rotateY(Math.PI / 4).scale(1.1, 1, 0.92)
    add('roof', r.translate(x, 8.25, z))
    box('dark', x, 0, z + 4.55, 1.4, 2.6, 0.2); box('paving', x + 8, 0.2, z + 4, 4, 0.05, 12, 4)
  }
  const apartment = (x: number, z: number, shop: boolean) => {
    const h = 12 + Math.floor(rand() * 4) * 3
    box(shop ? 'brick' : 'stucco', x, 0, z, 18, h, 18)
    box('trim', x, h, z, 18.8, 0.6, 18.8); box('dark', x + 4, h + 0.6, z - 3, 4, 1.5, 3)
    for (const side of [-1, 1]) {
      if (shop) {
        box('glass', x, 0.2, z + side * 9.1, 16, 3.2, 0.2)
        box('awning', x, 3.5, z + side * 10, 17, 0.25, 2); box('sign', x, 4.1, z + side * 9.2, 9, 0.9, 0.2)
      } else for (let y = 3; y < h; y += 3) for (const dx of [-4.5, 4.5]) {
        box('trim', x + dx, y, z + side * 9.7, 5, 0.2, 1.5); box('dark', x + dx, y + 1, z + side * 10.4, 5, 0.1, 0.1)
      }
    }
  }

  box('asphalt', 0, -1, -17.5, 364, 1, 385, 10)
  for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) {
    const x = i * STEP, z = j * STEP
    const park = j === -2, beach = j === 2
    box(beach ? 'sand' : 'paving', x, 0, z, BLOCK, 0.2, BLOCK, 4)
    for (let k = -21; k <= 21; k += 14) {
      lamps.push([x + k, 0.2, z + BLOCK / 2 - 1, 1])
      if (!park) (beach ? palms : trees).push([x + k + 6, 0.2, z - BLOCK / 2 + 2, 0.8 + rand() * 0.3])
    }
    benches.push([x - 14, 0.2, z + BLOCK / 2 - 3, 1])
    if (park) {
      box('grass', x, 0.2, z, 48, 0.08, 48, 6); box('paving', x, 0.29, z, 48, 0.02, 4, 4)
      for (let k = 0; k < 24; k++) {
        const tx = (rand() - 0.5) * 44, tz = (rand() - 0.5) * 44
        if (Math.abs(tz) > 5) trees.push([x + tx, 0.2, z + tz, 0.8 + rand() * 0.6])
      }
    } else if (beach) {
      apartment(x, z - 8, true)
      for (let k = 0; k < 6; k++) palms.push([x - 24 + k * 9, 0.2, z + 14 + rand() * 8, 1 + rand() * 0.3])
    } else for (const a of [-13, 13]) for (const b of [-13, 13]) {
      if (Math.abs(i) < 2 && j < 1) tower(rand() > 0.4 ? 'glass' : 'office', x + a, z + b, 17 + rand() * 4, 30 + rand() * 55)
      else if (i < 0) { house(x + a - 3, z + b); trees.push([x + a - 9, 0.2, z + b + 8, 0.7]) }
      else apartment(x + a, z + b, true)
    }
  }
  // lane markings and zebra crossings
  for (let r = -2.5; r <= 2.5; r++) {
    const c = r * STEP
    for (let t = -175; t <= 175; t += 7) {
      if (Math.abs(((t + 175) % STEP + STEP) % STEP) < 12 || ((t + 175) % STEP) > STEP - 12) continue
      box('yellow', c, 0, t, 0.25, 0.02, 4); box('yellow', t, 0, c, 4, 0.02, 0.25)
    }
    for (let q = -2.5; q <= 2.5; q++) for (let s = -5; s <= 5; s += 2) {
      box('paint', c + s, 0, q * STEP + 9, 1, 0.025, 3); box('paint', c + 9, 0, q * STEP + s, 3, 0.025, 1)
    }
  }
  box('sand', 0, -1.1, 195, 380, 1, 40, 8)
  return { parts, trees, palms, lamps, benches }
}
