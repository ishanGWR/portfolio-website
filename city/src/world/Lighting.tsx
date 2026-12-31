export const Lighting = () => <>
  <hemisphereLight args={['#cfe4ff', '#4a4034', 0.5]} />
  <directionalLight castShadow position={[160, 130, 80]} intensity={2.4} color="#ffe2bd"
    shadow-mapSize={[4096, 4096]} shadow-bias={-0.0004} shadow-normalBias={0.05}
    shadow-camera-left={-220} shadow-camera-right={220} shadow-camera-top={220}
    shadow-camera-bottom={-220} shadow-camera-far={600} />
</>
