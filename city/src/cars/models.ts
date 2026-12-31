import { useMemo } from 'react'
import * as THREE from 'three'
import { useGLTF } from '@react-three/drei'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

// if a car drives backwards, set its flip to true
export const CARS = {
  gt3: { length: 4.7, flip: false }, slr: { length: 4.66, flip: false },
  g500: { length: 4.8, flip: false }, g63: { length: 4.75, flip: false },
  mansion: { length: 46, flip: false }, embassy: { length: 46, flip: false },
  torre: { length: 48, flip: false }, highrise: { length: 40, flip: false },
  lamp: { length: 3.4, flip: false }, signal: { length: 1.2, flip: false },
}
export type CarName = keyof typeof CARS
export const url = (n: CarName) => `/models/${n}.glb`

// scales any model to real size, centred, with its tyres at y = 0
export function fit(scene: THREE.Object3D, name: CarName) {
  const model = scene.clone(true), root = new THREE.Group()
  root.add(model); root.rotation.y = CARS[name].flip ? Math.PI : 0
  root.updateMatrixWorld(true)
  let box = new THREE.Box3().setFromObject(root)
  const size = box.getSize(new THREE.Vector3())
  root.scale.setScalar(CARS[name].length / Math.max(size.x, size.z)); root.updateMatrixWorld(true)
  box = new THREE.Box3().setFromObject(root)
  const c = box.getCenter(new THREE.Vector3())
  root.position.set(-c.x, -box.min.y, -c.z); root.updateMatrixWorld(true)
  return root
}

const cache = new Map<CarName, THREE.Group>()
// merges a car into one mesh per material, so traffic stays fast
export function useStaticCar(name: CarName) {
  const { scene } = useGLTF(url(name))
  return useMemo(() => {
    if (!cache.has(name)) {
      const byMat = new Map<THREE.Material, THREE.BufferGeometry[]>()
      fit(scene, name).traverse((m: any) => {
        if (!m.isMesh) return
        const src: THREE.BufferGeometry = m.geometry, g = new THREE.BufferGeometry()
        const count = src.attributes.position.count
        for (const [key, n] of [['position', 3], ['normal', 3], ['uv', 2]] as const) {
          const a = src.attributes[key], out = new Float32Array(count * n)
          if (a) for (let i = 0; i < count; i++) for (let k = 0; k < n; k++) out[i * n + k] = a.getComponent(i, k)
          g.setAttribute(key, new THREE.BufferAttribute(out, n))
        }
        g.setIndex(src.index ? Array.from(src.index.array) : [...Array(count).keys()])
        g.applyMatrix4(m.matrixWorld)
        const mat = m.material as THREE.Material
        byMat.set(mat, [...(byMat.get(mat) ?? []), g])
      })
      const car = new THREE.Group()
      byMat.forEach((list, mat) => {
        const material = mat.clone(); material.side = THREE.DoubleSide
        const mesh = new THREE.Mesh(mergeGeometries(list)!, material)
        mesh.castShadow = mesh.receiveShadow = true; car.add(mesh)
      })
      cache.set(name, car)
    }
    return cache.get(name)!.clone()
  }, [scene, name])
}
