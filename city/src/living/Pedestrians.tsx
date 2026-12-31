import { Suspense, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import { useGame } from '../game/store'
import { quality } from '../final/Hud'

const URL = '/models/npcs.glb'
const TYPES = quality === 'high' ? 10 : 6, EACH = quality === 'low' ? 3 : 4
const clock = { value: 0 }, o = new THREE.Object3D()

// the models have no skeleton: lower the outstretched arms and mark which vertices swing
function prepare(mesh: THREE.Mesh) {
  const src = mesh.geometry, count = src.attributes.position.count, g = new THREE.BufferGeometry()
  for (const [key, n] of [['position', 3], ['normal', 3], ['uv', 2]] as const) {
    const a = src.attributes[key], out = new Float32Array(count * n)
    if (a) for (let i = 0; i < count; i++) for (let k = 0; k < n; k++) out[i * n + k] = a.getComponent(i, k)
    g.setAttribute(key, new THREE.BufferAttribute(out, n))
  }
  g.setIndex(src.index ? Array.from(src.index.array) : [...Array(count).keys()])
  g.applyMatrix4(mesh.matrixWorld)
  g.computeBoundingBox()
  const b = g.boundingBox!, c = b.getCenter(new THREE.Vector3()), s = 1.75 / (b.max.y - b.min.y)
  g.translate(-c.x, -b.min.y, -c.z).scale(s, s, s)
  const tPose = (b.max.x - b.min.x) * s > 1.2
  const p = g.attributes.position, nor = g.attributes.normal
  const swing = new Float32Array(count), pivot = new Float32Array(count)
  const v = new THREE.Vector3(), n = new THREE.Vector3(), z = new THREE.Vector3(0, 0, 1)
  for (let i = 0; i < count; i++) {
    v.fromBufferAttribute(p, i)
    const side = v.x > 0 ? 1 : -1, arm = THREE.MathUtils.smoothstep(Math.abs(v.x), 0.17, 0.27)
    if (tPose && arm > 0 && v.y > 1.05) {
      const q = new THREE.Quaternion().setFromAxisAngle(z, -side * 1.35 * arm), joint = new THREE.Vector3(side * 0.19, 1.42, 0)
      v.sub(joint).applyQuaternion(q).add(joint); n.fromBufferAttribute(nor, i).applyQuaternion(q)
      p.setXYZ(i, v.x, v.y, v.z); nor.setXYZ(i, n.x, n.y, n.z)
      swing[i] = -side * 0.6 * arm; pivot[i] = 1.42
    } else if (v.y < 0.95) {
      swing[i] = side * (1 - THREE.MathUtils.smoothstep(v.y, 0.78, 0.95)); pivot[i] = 0.92
    }
  }
  g.setAttribute('swing', new THREE.BufferAttribute(swing, 1))
  g.setAttribute('pivot', new THREE.BufferAttribute(pivot, 1))
  const material = (mesh.material as THREE.MeshStandardMaterial).clone()
  material.onBeforeCompile = sh => {
    sh.uniforms.uTime = clock
    sh.vertexShader = 'attribute float swing; attribute float pivot; uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      float a = sin(uTime * 6.0 + instanceMatrix[3].x + instanceMatrix[3].z) * 0.5 * swing;
      float dy = transformed.y - pivot;
      transformed.y = pivot + dy * cos(a) - transformed.z * sin(a);
      transformed.z = dy * sin(a) + transformed.z * cos(a);`)
  }
  return { geometry: g, material }
}

// position and heading along the sidewalk around one block
const R = 26.8
function edge(u: number): [number, number, number] {
  const side = Math.floor(u * 4) % 4, t = ((u * 4) % 1) * 2 * R - R
  return side === 0 ? [t, -R, Math.PI / 2] : side === 1 ? [R, t, 0] : side === 2 ? [-t, R, -Math.PI / 2] : [-R, -t, Math.PI]
}

function Crowd() {
  const { scene } = useGLTF(URL)
  const people = useMemo(() => {
    scene.updateMatrixWorld(true)
    const meshes: THREE.Mesh[] = []
    scene.traverse(m => { if ((m as THREE.Mesh).isMesh) meshes.push(m as THREE.Mesh) })
    const step = Math.max(1, Math.floor(meshes.length / TYPES))
    return meshes.filter((_, i) => i % step === 0).slice(0, TYPES).map(prepare)
  }, [scene])
  const refs = useRef<(THREE.InstancedMesh | null)[]>([])
  useFrame((_, dt) => {
    if (useGame.getState().paused) return
    clock.value += Math.min(dt, 0.1)
    refs.current.forEach((mesh, type) => {
      if (!mesh) return
      for (let k = 0; k < EACH; k++) {
        const i = type + k * people.length
        const [x, z, yaw] = edge((i * 0.137 + clock.value * (0.006 + (i % 4) * 0.0006)) % 1)
        o.position.set(((i % 5) - 2) * 70 + x, 0.2, ((Math.floor(i / 5) % 4) - 2) * 70 + z)
        o.rotation.y = yaw; o.updateMatrix(); mesh.setMatrixAt(k, o.matrix)
      }
      mesh.instanceMatrix.needsUpdate = true
    })
  })
  return <>{people.map((p, i) => <instancedMesh key={i} ref={m => { refs.current[i] = m }} args={[p.geometry, p.material, EACH]} frustumCulled={false} />)}</>
}

export const Pedestrians = () => <Suspense fallback={null}><Crowd /></Suspense>
