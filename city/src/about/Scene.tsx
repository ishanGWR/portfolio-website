import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { Float, MeshReflectorMaterial, RoundedBox, Sparkles, useGLTF, useCursor } from '@react-three/drei'
import gsap from 'gsap'
import { Lounge } from './Lounge'

type P = [number, number, number]

function tex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')!)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t
}
const Std = ({ c, m = 0.2, r = 0.5, glow = 0 }: { c: string; m?: number; r?: number; glow?: number }) =>
  <meshStandardMaterial color={c} metalness={m} roughness={r} emissive={c} emissiveIntensity={glow} />
function Limb({ a, b, r, c }: { a: P; b: P; r: number; c: string }) {
  const [pos, q, len] = useMemo(() => {
    const A = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A), l = d.length()
    return [A.addScaledVector(d, 0.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), l]
  }, [a, b])
  return <mesh position={pos} quaternion={q} castShadow><capsuleGeometry args={[r, len, 8, 20]} /><Std c={c} r={0.8} m={0} /></mesh>
}
function Card({ title, position, color, onPick }: { title: string; position: P; color: string; onPick: () => void }) {
  const ref = useRef<THREE.Group>(null), [hover, setHover] = useState(false)
  useCursor(hover)
  const map = useMemo(() => tex(512, 256, g => {
    g.fillStyle = 'rgba(20,30,70,.65)'; g.roundRect(6, 6, 500, 244, 30); g.fill()
    g.fillStyle = '#fff'; g.font = '600 46px system-ui'; g.textAlign = 'center'; g.fillText(title, 256, 130)
    g.font = '26px system-ui'; g.fillStyle = color; g.fillText('CLICK TO OPEN', 256, 190)
  }), [title, color])
  const edge = useRef<THREE.MeshBasicMaterial>(null)
  useFrame(({ clock }, dt) => {
    ref.current!.scale.setScalar(THREE.MathUtils.damp(ref.current!.scale.x, hover ? 1.18 : 1, 8, dt))
    edge.current!.opacity = hover ? 1 : 0.5 + Math.sin(clock.elapsedTime * 3 + position[0]) * 0.3
  })
  return <Float speed={2} floatIntensity={0.5} rotationIntensity={0.15} position={position}>
    <group ref={ref} onClick={e => { e.stopPropagation(); onPick() }} onPointerOver={e => { e.stopPropagation(); setHover(true) }} onPointerOut={() => setHover(false)}>
      <mesh position-z={-0.01}><planeGeometry args={[1.06, 0.56]} /><meshBasicMaterial ref={edge} color={color} transparent toneMapped={false} /></mesh>
      <mesh><planeGeometry args={[1.02, 0.52]} /><meshBasicMaterial color="#080d20" /></mesh>
      <mesh position-z={0.005}><planeGeometry args={[1, 0.5]} /><meshBasicMaterial map={map} transparent /></mesh>
    </group>
  </Float>
}

export function Scene({ lite, cards, onPick }: { lite: boolean; cards: string[]; onPick: (i: number) => void }) {
  const camera = useThree(s => s.camera), aspect = useThree(s => s.size.width / s.size.height)
  const rig = useRef({ z: 14, y: 4 }), earth = useRef<THREE.Mesh>(null), strips = useRef<THREE.Group>(null)
  useEffect(() => { const t = gsap.to(rig.current, { z: 8, y: 2.1, duration: 3, ease: 'power3.out' }); return () => { t.kill() } }, [])
  useFrame(({ pointer, clock }, dt) => {
    camera.position.x = THREE.MathUtils.damp(camera.position.x, pointer.x * 1.8, 3, dt)
    camera.position.y = rig.current.y + pointer.y * 0.6; camera.position.z = rig.current.z
    camera.lookAt(0, 1.35, 0)
    earth.current!.rotation.y += dt * 0.15
    strips.current!.children.forEach((m: any, i) => { m.material.emissiveIntensity = 1.5 + Math.sin(clock.elapsedTime * 2 - i) })
  })
  const maps = useMemo(() => ({
    city: tex(2048, 1024, g => {
      const sky = g.createLinearGradient(0, 0, 0, 1024); sky.addColorStop(0, '#030617'); sky.addColorStop(1, '#2a1b5c'); g.fillStyle = sky; g.fillRect(0, 0, 2048, 1024)
      g.fillStyle = '#e8eefc'; g.beginPath(); g.arc(1450, 250, 70, 0, 7); g.fill()
      for (let x = 0; x < 2048; x += 60 + Math.random() * 50) {
        const h = 200 + Math.random() * 550; g.fillStyle = '#090d22'; g.fillRect(x, 1024 - h, 70, h)
        for (let y = 1024 - h + 10; y < 1024; y += 16) for (let k = 6; k < 64; k += 14) if (Math.random() < 0.35) { g.fillStyle = Math.random() < 0.7 ? '#7fb4ff' : '#ffb86b'; g.fillRect(x + k, y, 5, 7) }
      }
    }),
    earth: tex(1024, 512, g => {
      g.fillStyle = '#0b3a82'; g.fillRect(0, 0, 1024, 512)
      for (let c = 0; c < 12; c++) { const cx = Math.random() * 1024, cy = 90 + Math.random() * 330; g.fillStyle = '#2f7d55'; for (let i = 0; i < 60; i++) { g.beginPath(); g.arc(cx + (Math.random() - 0.5) * 160, cy + (Math.random() - 0.5) * 90, 4 + Math.random() * 18, 0, 7); g.fill() } }
    }),
    code: tex(512, 320, g => {
      g.fillStyle = '#060b18'; g.fillRect(0, 0, 512, 320); g.font = '18px monospace'
      ;['const ishan = {', "  role: 'Developer',", "  loves: ['AI', '3D', 'Web'],", '  build(idea) {', '    return project(idea)', '  }', '}'].forEach((l, i) => { g.fillStyle = i % 2 ? '#8fd3ff' : '#c58bff'; g.fillText(l, 24, 46 + i * 38) })
    }),
    symbols: ['</>', '{ }', '=>', '#'].map(s => tex(128, 128, g => { g.fillStyle = '#7cc4ff'; g.font = 'bold 60px monospace'; g.textAlign = 'center'; g.fillText(s, 64, 84) })),
  }), [])
  return <group scale={aspect < 1 ? 0.55 : 1}>
    <color attach="background" args={['#03040c']} /><fog attach="fog" args={['#03040c', 9, 24]} />
    <ambientLight intensity={0.35} />
    <spotLight position={[2, 6, 3]} angle={0.5} penumbra={1} intensity={90} color="#cfe0ff" castShadow />
    <pointLight position={[-3, 2, 1]} intensity={20} color="#8b3dff" /><pointLight position={[4, 1, 0]} intensity={20} color="#1e7bff" />
    <mesh position={[0, 3, -6]}><planeGeometry args={[18, 9]} /><meshBasicMaterial map={maps.city} fog={false} /></mesh>
    {[-6, -3, 0, 3, 6].map(x => <mesh key={x} position={[x, 3, -5.8]}><boxGeometry args={[0.12, 9, 0.2]} /><Std c="#10131f" m={0.9} r={0.3} /></mesh>)}
    <mesh rotation-x={-Math.PI / 2} receiveShadow><planeGeometry args={[20, 14]} />
      {lite ? <Std c="#070a16" m={0.8} r={0.25} /> : <MeshReflectorMaterial resolution={512} mirror={0.6} blur={[300, 80]} mixBlur={1} mixStrength={6} color="#0a0e1c" metalness={0.6} roughness={0.7} />}
    </mesh>
    <group ref={strips}>{[-4, -2.4, 3.6, 5.2].map((x, i) => <mesh key={x} position={[x, 0.02, -1]}><boxGeometry args={[0.05, 0.03, 10]} /><Std c={i % 2 ? '#2f7bff' : '#9b4dff'} glow={2} /></mesh>)}</group>
    <Lounge code={maps.code} />
    <mesh ref={earth} position={[1, 0.78, 0.4]}><sphereGeometry args={[0.3, 64, 48]} /><meshStandardMaterial map={maps.earth} emissiveMap={maps.earth} emissive="#fff" emissiveIntensity={0.35} /></mesh>
    <group position={[1.65, 0.4, 0.45]} scale={0.6} rotation-y={-0.4}> {/* books and laptop */}
      {['#1b3a7a', '#43247a', '#0f5466'].map((c, i) => <group key={c} position={[0, 0.09 + i * 0.17, 0]}>
        <RoundedBox args={[0.9, 0.15, 0.6]} radius={0.02}><Std c={c} /></RoundedBox><mesh position={[0, 0, 0.305]}><boxGeometry args={[0.7, 0.02, 0.01]} /><Std c="#7cc4ff" glow={3} /></mesh></group>)}
      <RoundedBox args={[0.75, 0.04, 0.5]} radius={0.015} position={[0, 0.53, 0]}><Std c="#3a3f4d" m={1} r={0.3} /></RoundedBox>
      <mesh position={[0, 0.77, -0.27]} rotation-x={-0.18}><planeGeometry args={[0.72, 0.45]} /><meshBasicMaterial map={maps.code} side={THREE.DoubleSide} /></mesh>
    </group>
    <Float position={[0.25, 0.75, 0.5]} speed={3}>{/* astronaut */}
      <mesh position-y={0.3}><sphereGeometry args={[0.17, 24, 18]} /><Std c="#eef0f4" /></mesh><mesh position={[0, 0.3, 0.09]}><sphereGeometry args={[0.11, 24, 18]} /><Std c="#14336b" m={1} r={0.05} /></mesh>
      <mesh><capsuleGeometry args={[0.13, 0.14, 6, 16]} /><Std c="#eef0f4" /></mesh>
      {[-1, 1].map(s => <group key={s}><Limb a={[s * 0.14, 0.08, 0]} b={[s * 0.27, -0.06, 0]} r={0.05} c="#dfe2e8" /><Limb a={[s * 0.07, -0.14, 0]} b={[s * 0.1, -0.34, 0]} r={0.06} c="#dfe2e8" /></group>)}
    </Float>
    <Float position={[-0.6, 3.2, -1]} rotationIntensity={1}>{/* AI brain */}
      {[-0.17, 0.17].map(x => <mesh key={x} position-x={x} scale={[0.7, 0.85, 1.1]}><icosahedronGeometry args={[0.32, 3]} /><meshBasicMaterial color="#b36bff" wireframe toneMapped={false} /></mesh>)}
      <Sparkles count={30} scale={1} size={3} color="#d9b3ff" />
    </Float>
    {maps.symbols.map((t, i) => <Float key={i} speed={2 + i} floatIntensity={1.5} position={[[-1.6, 2.4, 4.4, 0.2][i], [0.7, 3.5, 2.4, 3.9][i], -1.5]}><sprite scale={0.6}><spriteMaterial map={t} transparent /></sprite></Float>)}
    {cards.map((t, i) => <Card key={t} title={t} color={i % 2 ? '#b36bff' : '#3da5ff'} onPick={() => onPick(i)}
      position={([[-0.55, 2.55, 0.2], [2.5, 2.45, 0.2], [3, 1.6, 0.8], [-0.65, 1.45, 0.8], [-0.35, 0.55, 1.4]] as P[])[i]} />)}
    <Sparkles count={lite ? 60 : 250} scale={[12, 5, 8]} position={[0, 2.5, 0]} size={2} speed={0.3} color="#8ab8ff" />
  </group>
}
