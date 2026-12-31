import * as THREE from 'three'
export const rand = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647 })()

function canvas(draw: (g: CanvasRenderingContext2D) => void, size = 256) {
  const c = document.createElement('canvas'); c.width = c.height = size
  draw(c.getContext('2d')!)
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8
  return t
}
const noise = (base: string, n = 5000, a = 0.12) => canvas(g => {
  g.fillStyle = base; g.fillRect(0, 0, 256, 256)
  for (let i = 0; i < n; i++) {
    g.fillStyle = `rgba(${rand() > 0.5 ? '255,255,255' : '0,0,0'},${rand() * a})`
    g.fillRect(rand() * 256, rand() * 256, 2, 2)
  }
})
const facade = (wall: string, glass: string, frame: number) => canvas(g => {
  g.fillStyle = wall; g.fillRect(0, 0, 256, 256)
  for (let x = 0; x < 4; x++) for (let y = 0; y < 4; y++) {
    const px = x * 64 + frame, py = y * 64 + frame, s = 64 - frame * 2
    g.fillStyle = glass; g.fillRect(px, py, s, s)
    g.fillStyle = `rgba(255,255,255,${rand() * 0.25})`; g.fillRect(px, py, s, s * rand())
    g.fillStyle = '#222'; g.fillRect(px + s / 2, py, 2, s)
  }
})
const std = (map: THREE.Texture, roughness = 0.9, metalness = 0) =>
  new THREE.MeshStandardMaterial({ map, roughness, metalness, bumpMap: map, bumpScale: 0.6 })
const flat = (color: string, roughness = 0.7, metalness = 0) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness })

export const makeMaterials = () => ({
  asphalt: std(noise('#3b3d40', 9000, 0.18)), paving: std(noise('#99968e')),
  grass: std(noise('#506b32', 12000, 0.25)), sand: std(noise('#d4bd8c')),
  glass: std(facade('#64727c', '#3f6b85', 3), 0.12, 0.75),
  office: std(facade('#c7c1b4', '#2e4352', 12), 0.5, 0.2),
  brick: std(facade('#9a5440', '#334149', 15)), stucco: std(facade('#d9c4a0', '#3a4a55', 16)),
  trim: flat('#d8d5cd'), dark: flat('#25282c', 0.4, 0.6), roof: flat('#7d3f32'),
  paint: flat('#e8e6da'), yellow: flat('#e0ad25'), awning: flat('#1f6f69'),
  sign: new THREE.MeshStandardMaterial({ color: '#111', emissive: '#ff3d77', emissiveIntensity: 1.6 }),
})
export type MatName = keyof ReturnType<typeof makeMaterials>
export { canvas }
