import { useMemo } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { Instances, layout } from './City'
import { canvas, rand } from './textures'

export function Vegetation() {
  const a = useMemo(() => {
    const leaf = canvas(g => {
      for (let i = 0; i < 260; i++) {
        const r = Math.sqrt(rand()) * 115, t = rand() * 6.28
        g.fillStyle = `hsl(${85 + rand() * 30},45%,${20 + rand() * 25}%)`
        g.beginPath(); g.ellipse(128 + r * Math.cos(t), 128 + r * Math.sin(t), 12, 6, rand() * 3, 0, 6.28); g.fill()
      }
    })
    const crown = mergeGeometries(Array.from({ length: 45 }, () => new THREE.PlaneGeometry(2.4, 2.4)
      .rotateX(rand() * 3).rotateY(rand() * 6.28)
      .translate((rand() - 0.5) * 3.2, 4.8 + (rand() - 0.5) * 2.6, (rand() - 0.5) * 3.2)))!
    const fronds = mergeGeometries(Array.from({ length: 9 }, (_, i) => {
      const g = new THREE.PlaneGeometry(4.5, 1.2, 8, 1).translate(2.25, 0, 0).rotateX(-Math.PI / 2)
      const p = g.attributes.position
      for (let v = 0; v < p.count; v++) {
        const x = p.getX(v); p.setY(v, x * 0.45 - x * x * 0.17); p.setZ(v, p.getZ(v) * (1 - x / 5))
      }
      g.computeVertexNormals()
      return g.rotateY(i * 0.7).translate(0, 7, 0)
    }))!
    return {
      crown, fronds,
      trunk: new THREE.CylinderGeometry(0.18, 0.32, 4.6, 8).translate(0, 2.3, 0),
      palm: new THREE.CylinderGeometry(0.2, 0.35, 7, 8).translate(0, 3.5, 0),
      bark: new THREE.MeshStandardMaterial({ color: '#5a4433', roughness: 1 }),
      leaves: new THREE.MeshStandardMaterial({ map: leaf, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.8 }),
      frondMat: new THREE.MeshStandardMaterial({ color: '#3f7a35', side: THREE.DoubleSide, roughness: 0.7 }),
    }
  }, [])
  return <>
    <Instances spots={layout.trees} geometry={a.trunk} material={a.bark} />
    <Instances spots={layout.trees} geometry={a.crown} material={a.leaves} />
    <Instances spots={layout.palms} geometry={a.palm} material={a.bark} />
    <Instances spots={layout.palms} geometry={a.fronds} material={a.frondMat} />
  </>
}
