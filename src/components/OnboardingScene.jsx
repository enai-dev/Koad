import { useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, Environment, MeshTransmissionMaterial } from '@react-three/drei'
import * as THREE from 'three'

function Knot() {
  const ref = useRef()
  useFrame((state, delta) => {
    if (!ref.current) return
    ref.current.rotation.y += delta * 0.25
    ref.current.rotation.x += delta * 0.1
    // sigue ligeramente al puntero
    const { x, y } = state.pointer
    ref.current.position.x = THREE.MathUtils.lerp(ref.current.position.x, x * 0.3, 0.05)
    ref.current.position.y = THREE.MathUtils.lerp(ref.current.position.y, y * 0.3, 0.05)
  })

  return (
    <Float speed={1.2} rotationIntensity={0.4} floatIntensity={0.6}>
      <mesh ref={ref} scale={1.2}>
        <icosahedronGeometry args={[1, 1]} />
        <MeshTransmissionMaterial
          backside
          samples={4}
          thickness={0.8}
          chromaticAberration={0.04}
          anisotropy={0.2}
          distortion={0.2}
          distortionScale={0.2}
          temporalDistortion={0.1}
          color="#818cf8"
          attenuationColor="#6366f1"
          attenuationDistance={1.5}
          roughness={0.1}
        />
      </mesh>
    </Float>
  )
}

export default function OnboardingScene() {
  return (
    <div className="w-full h-64">
      <Canvas camera={{ position: [0, 0, 4], fov: 45 }} dpr={[1, 1.5]}>
        <ambientLight intensity={0.5} />
        <directionalLight position={[3, 3, 3]} intensity={1.5} color="#c7d2fe" />
        <pointLight position={[-3, -2, -2]} intensity={2} color="#38bdf8" />
        <Knot />
        <Environment preset="city" />
      </Canvas>
    </div>
  )
}