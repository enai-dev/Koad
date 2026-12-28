import { useRef, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, Environment, Lightformer, Sparkles } from '@react-three/drei'
import * as THREE from 'three'

const { damp } = THREE.MathUtils
const reduceMotion =
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Coordenadas del icono de 512px -> unidades 3D
const X = (x) => (x - 256) / 140
const Y = (y) => (256 - y) / 140

// Trazado: ['M'|'L', x, y] o ['Q', cx, cy, x, y]
function makeShape(path) {
  const s = new THREE.Shape()
  path.forEach(([c, a, b, d, e]) => {
    if (c === 'M') s.moveTo(X(a), Y(b))
    else if (c === 'L') s.lineTo(X(a), Y(b))
    else s.quadraticCurveTo(X(a), Y(b), X(d), Y(e))
  })
  return s
}

// Las tres cintas de la K, con su degradado
const PIECES = [
  {
    path: [['M', 84, 200], ['Q', 86, 106, 166, 104], ['Q', 173, 104, 173, 112],
      ['L', 173, 330], ['L', 100, 404], ['Q', 84, 404, 84, 390]],
    colors: ['#8b4dfa', '#4cc9ff'], from: [173, 404], to: [84, 104],
    z: -0.08, enter: [-3, 1, 1],
  },
  {
    path: [['M', 84, 345], ['Q', 86, 322, 105, 300], ['L', 290, 128], ['Q', 312, 109, 345, 109],
      ['L', 428, 109], ['L', 175, 390], ['Q', 162, 404, 135, 404], ['L', 98, 404],
      ['Q', 84, 404, 84, 390]],
    colors: ['#4a63f5', '#a866ff'], from: [84, 404], to: [428, 109],
    z: 0.08, enter: [2.5, 2.5, 1],
  },
  {
    path: [['M', 222, 305], ['L', 298, 235], ['L', 430, 392], ['Q', 436, 401, 424, 401],
      ['L', 340, 401], ['Q', 318, 401, 302, 383]],
    colors: ['#190b48', '#a552ff'], from: [260, 270], to: [390, 401],
    z: -0.2, enter: [2.5, -2.5, 1],
  },
]

function makeGeometry({ path, colors, from, to }) {
  const geo = new THREE.ExtrudeGeometry(makeShape(path), {
    depth: 0.14, bevelThickness: 0.035, bevelSize: 0.018, bevelSegments: 4, curveSegments: 20,
  })
  const a = new THREE.Vector2(X(from[0]), Y(from[1]))
  const dir = new THREE.Vector2(X(to[0]), Y(to[1])).sub(a)
  const c1 = new THREE.Color(colors[0])
  const c2 = new THREE.Color(colors[1])
  const pos = geo.attributes.position
  const col = []
  const p = new THREE.Vector2()
  for (let i = 0; i < pos.count; i++) {
    p.set(pos.getX(i), pos.getY(i)).sub(a)
    const t = THREE.MathUtils.clamp(p.dot(dir) / dir.lengthSq(), 0, 1)
    const c = c1.clone().lerp(c2, t)
    col.push(c.r, c.g, c.b)
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
  return geo
}

// La K se monta pieza a pieza al entrar
function Logo({ step }) {
  const group = useRef()
  const parts = useRef([])
  const time = useRef(0)
  const geos = useMemo(() => PIECES.map(makeGeometry), [])

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    time.current += dt
    parts.current.forEach((m, i) => {
      const t = reduceMotion ? 1 : THREE.MathUtils.clamp((time.current - i * 0.18) / 1.1, 0, 1)
      const k = Math.pow(1 - t, 4)
      const [x, y, z] = PIECES[i].enter
      m.position.set(x * k, y * k, PIECES[i].z + z * k)
      m.rotation.set(0, k * 2.5, k)
    })
    const g = group.current
    const s = [0.82, 0.6, 0.78][step]
    g.scale.setScalar(damp(g.scale.x, s, 4, dt))
    const sway = reduceMotion ? 0 : Math.sin(time.current * 0.7) * 0.3
    g.rotation.y = damp(g.rotation.y, sway + state.pointer.x * 0.35, 4, dt)
    g.rotation.x = damp(g.rotation.x, -state.pointer.y * 0.2, 4, dt)
    // en el paso de notificaciones, se sacude como un móvil que vibra
    const buzz = step === 2 && !reduceMotion && time.current % 2.2 < 0.45
    g.rotation.z = buzz ? Math.sin(time.current * 45) * 0.07 : damp(g.rotation.z, 0, 8, dt)
  })

  return (
    <group ref={group}>
      {geos.map((geo, i) => (
        <mesh key={i} ref={(m) => (parts.current[i] = m)} geometry={geo}>
          <meshPhysicalMaterial vertexColors roughness={0.28} metalness={0.15}
            clearcoat={1} clearcoatRoughness={0.15} />
        </mesh>
      ))}
    </group>
  )
}

const GREEN = '#4ade80'
const AMBER = '#fbbf24'
const COLORS = ['#38bdf8', '#818cf8', '#a855f7', '#6366f1', '#22d3ee', '#c084fc', '#60a5fa']

// La cuadrilla: quién viene (verde), quién pasa (ámbar) y quién desaparece
function Friend({ i, step }) {
  const ref = useRef()
  const ring = useRef()
  const time = useRef(0)

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05)
    time.current += dt
    const t = time.current
    const angle = (i / COLORS.length) * Math.PI * 2 + (reduceMotion ? 0 : t * 0.22)
    const rx = [2.05, 1.75, 1.9][step]
    const jump = step === 2 && !reduceMotion
      ? Math.max(0, Math.sin(t * 5.7 - i * 0.7)) * 0.22 : 0
    const g = ref.current
    g.position.x = damp(g.position.x, Math.cos(angle) * rx, 5, dt)
    g.position.y = damp(g.position.y, Math.sin(angle) * 0.55 - 0.25, 5, dt) + jump * dt * 6
    g.position.z = damp(g.position.z, Math.sin(angle) * 1.1, 5, dt)

    // el último se esfuma de vez en cuando en el primer paso
    const gone = step === 0 && i === 6 && t % 5 > 3
    const enter = t > 1 + i * 0.15 || reduceMotion ? 1 : 0
    g.scale.setScalar(damp(g.scale.x, gone ? 0 : enter, 8, dt))

    const answered = step === 0 && t > 2.2 + i * 0.35
    ring.current.scale.setScalar(damp(ring.current.scale.x, answered ? 1 : 0, 9, dt))
  })

  return (
    <group ref={ref} scale={0}>
      <mesh position={[0, 0.12, 0]}>
        <sphereGeometry args={[0.095, 24, 24]} />
        <meshStandardMaterial color={COLORS[i]} emissive={COLORS[i]} emissiveIntensity={0.35} roughness={0.3} />
      </mesh>
      <mesh position={[0, -0.07, 0]}>
        <sphereGeometry args={[0.15, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color={COLORS[i]} emissive={COLORS[i]} emissiveIntensity={0.35} roughness={0.3} />
      </mesh>
      <mesh ref={ring} position={[0.14, 0.21, 0.05]} scale={0}>
        <sphereGeometry args={[0.055, 16, 16]} />
        <meshBasicMaterial color={i % 3 === 2 ? AMBER : GREEN} toneMapped={false} />
      </mesh>
    </group>
  )
}

function roundedRect(path, w, h, r) {
  const x = -w / 2
  const y = -h / 2
  path.moveTo(x + r, y)
  path.lineTo(x + w - r, y)
  path.quadraticCurveTo(x + w, y, x + w, y + r)
  path.lineTo(x + w, y + h - r)
  path.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  path.lineTo(x + r, y + h)
  path.quadraticCurveTo(x, y + h, x, y + h - r)
  path.lineTo(x, y + r)
  path.quadraticCurveTo(x, y, x + r, y)
  return path
}

// Paso 2: un móvil se dibuja alrededor de la K
function Phone({ active }) {
  const ref = useRef()
  const shape = useMemo(() => {
    const s = roundedRect(new THREE.Shape(), 1.75, 2.8, 0.28)
    s.holes.push(roundedRect(new THREE.Path(), 1.63, 2.68, 0.23))
    return s
  }, [])

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    const g = ref.current
    g.scale.setScalar(damp(g.scale.x, active ? 1 : 0, 6, dt))
    g.rotation.y = damp(g.rotation.y, active ? state.pointer.x * 0.35 - 0.25 : -Math.PI, 5, dt)
    g.visible = g.scale.x > 0.01
  })

  return (
    <group ref={ref} scale={0}>
      <mesh>
        <extrudeGeometry args={[shape, { depth: 0.1, bevelEnabled: false, curveSegments: 16 }]} />
        <meshStandardMaterial color="#c7d2fe" metalness={0.8} roughness={0.2} />
      </mesh>
      <mesh position={[0, 1.18, 0.05]}>
        <boxGeometry args={[0.45, 0.09, 0.08]} />
        <meshStandardMaterial color="#c7d2fe" metalness={0.8} roughness={0.2} />
      </mesh>
    </group>
  )
}

// Paso 3: ondas de aviso y el globo de notificación
function Alerts({ active }) {
  const rings = useRef([])
  const badge = useRef()

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime
    rings.current.forEach((m, i) => {
      const p = reduceMotion ? (i + 1) / 4 : (t * 0.45 + i / 3) % 1
      m.scale.setScalar(0.8 + p * 1.8)
      m.material.opacity = active ? (1 - p) * 0.6 : 0
    })
    const b = badge.current
    b.scale.setScalar(damp(b.scale.x, active ? 1 : 0, 9, Math.min(delta, 0.05)))
  })

  return (
    <group>
      {[0, 1, 2].map((i) => (
        <mesh key={i} ref={(m) => (rings.current[i] = m)} position={[0, 0, -0.4]}>
          <torusGeometry args={[1, 0.012, 8, 96]} />
          <meshBasicMaterial color="#818cf8" transparent opacity={0} depthWrite={false} />
        </mesh>
      ))}
      <mesh ref={badge} position={[0.95, 0.8, 0.35]} scale={0}>
        <sphereGeometry args={[0.2, 32, 32]} />
        <meshStandardMaterial color="#fb7185" emissive="#f43f5e" emissiveIntensity={0.6} />
      </mesh>
    </group>
  )
}

export default function OnboardingScene({ step = 0 }) {
  return (
    <div className="w-full h-72" aria-hidden="true">
      <Canvas camera={{ position: [0, 0.3, 6], fov: 40 }} dpr={[1, 2]} style={{ touchAction: 'pan-y' }}
        onCreated={({ camera }) => camera.lookAt(0, 0, 0)}>
        <ambientLight intensity={0.6} />
        <directionalLight position={[3, 3, 4]} intensity={1.4} color="#e0e7ff" />
        <pointLight position={[-3, -1, 2]} intensity={6} color="#38bdf8" />
        <pointLight position={[3, -2, 1]} intensity={6} color="#a855f7" />

        <Float speed={reduceMotion ? 0 : 1.6} rotationIntensity={0.15} floatIntensity={0.35}>
          <Logo step={step} />
          <Phone active={step === 1} />
          <Alerts active={step === 2} />
        </Float>
        {COLORS.map((_, i) => <Friend key={i} i={i} step={step} />)}
        <Sparkles count={45} scale={[6, 3.5, 2]} size={2} speed={reduceMotion ? 0 : 0.3} color="#a5b4fc" />

        {/* Reflejos generados en local: no descarga ningún HDR */}
        <Environment resolution={128}>
          <Lightformer intensity={2} position={[0, 3, 3]} scale={[6, 1, 1]} />
          <Lightformer intensity={1.5} color="#38bdf8" position={[-4, 0, 2]} scale={[1, 4, 1]} />
          <Lightformer intensity={1.5} color="#a855f7" position={[4, 0, 2]} scale={[1, 4, 1]} />
        </Environment>
      </Canvas>
    </div>
  )
}