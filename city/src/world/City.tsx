import { useMemo, useLayoutEffect, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { buildLayout, Spot } from './layout'
import { makeMaterials, canvas, rand, MatName } from './textures'

export const layout = buildLayout()

export function Instances({ spots, geometry, material }: { spots: Spot[]; geometry: THREE.BufferGeometry; material: THREE.Material }) {
  const ref = useRef<THREE.InstancedMesh>(null)
  useLayoutEffect(() => {
    const o = new THREE.Object3D()
    spots.forEach(([x, y, z, s], i) => {
      o.position.set(x, y, z); o.scale.setScalar(s); o.rotation.y = i % 7; o.updateMatrix()
      ref.current!.setMatrixAt(i, o.matrix)
    })
    ref.current!.instanceMatrix.needsUpdate = true
    ref.current!.computeBoundingSphere()
  }, [spots])
  return <instancedMesh ref={ref} args={[geometry, material, spots.length]} castShadow receiveShadow />
}

function Water() {
  const map = useMemo(() => {
    const t = canvas(g => {
      g.fillStyle = '#1d6077'; g.fillRect(0, 0, 256, 256)
      for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(190,230,240,${rand() * 0.25})`; g.fillRect(rand() * 256, rand() * 256, 8 + rand() * 20, 2) }
    })
    t.repeat.set(30, 15); return t
  }, [])
  useFrame((_, dt) => { map.offset.x += dt * 0.015; map.offset.y += dt * 0.008 })
  return <mesh rotation-x={-Math.PI / 2} position={[0, -0.3, 465]}>
    <planeGeometry args={[1400, 500]} />
    <meshStandardMaterial map={map} bumpMap={map} bumpScale={2} roughness={0.12} metalness={0.5} />
  </mesh>
}

export function City() {
  const meshes = useMemo(() => {
    const mats = makeMaterials()
    return [...layout.parts].map(([name, list]) => ({ name, geo: mergeGeometries(list)!, mat: mats[name as MatName] }))
  }, [])
  const street = useMemo(() => {
    const at = (g: THREE.BufferGeometry, x: number, y: number, z = 0) => g.translate(x, y, z)
    return {
      pole: mergeGeometries([at(new THREE.CylinderGeometry(0.1, 0.18, 7, 8), 0, 3.5), at(new THREE.BoxGeometry(1.6, 0.12, 0.12), 0.7, 7)])!,
      bulb: at(new THREE.SphereGeometry(0.28, 12, 8), 1.4, 6.85),
      bench: mergeGeometries([at(new THREE.BoxGeometry(2.4, 0.15, 0.7), 0, 0.55), at(new THREE.BoxGeometry(2.4, 0.6, 0.12), 0, 1, -0.33),
        at(new THREE.BoxGeometry(0.12, 0.55, 0.6), -1, 0.27), at(new THREE.BoxGeometry(0.12, 0.55, 0.6), 1, 0.27)])!,
      metal: new THREE.MeshStandardMaterial({ color: '#30353a', metalness: 0.8, roughness: 0.35 }),
      glow: new THREE.MeshStandardMaterial({ color: '#fff3d0', emissive: '#ffd58a', emissiveIntensity: 1.2 }),
      wood: new THREE.MeshStandardMaterial({ color: '#77502f', roughness: 0.8 }),
    }
  }, [])
  return <>
    {meshes.map(m => <mesh key={m.name} geometry={m.geo} material={m.mat} castShadow receiveShadow />)}
    <Instances spots={layout.lamps} geometry={street.pole} material={street.metal} />
    <Instances spots={layout.lamps} geometry={street.bulb} material={street.glow} />
    <Instances spots={layout.benches} geometry={street.bench} material={street.wood} />
    <Water />
  </>
}
