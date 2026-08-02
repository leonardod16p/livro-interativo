import { useMemo, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { MathText } from '../../utils/MathText'

// Sólido de exemplo: um cone, com raio da seção transversal r(h) = R(1-h/H)
// (área S(h) = π r(h)²) — fácil de comparar com a fórmula fechada do
// volume do cone: V = (1/3)π R² H.
const R = 1.5
const HEIGHT = 3
const TRUE_VOLUME = (Math.PI * R * R * HEIGHT) / 3

function radiusAt(h) {
  return R * (1 - h / HEIGHT)
}
function areaAt(h) {
  const r = radiusAt(h)
  return Math.PI * r * r
}

function ConeStack({ n }) {
  const dh = HEIGHT / n
  const disks = useMemo(() => {
    const arr = []
    for (let i = 0; i < n; i++) {
      const hMid = (i + 0.5) * dh
      arr.push({ i, y: hMid - HEIGHT / 2, r: radiusAt(hMid) })
    }
    return arr
  }, [n, dh])

  return (
    <group>
      {disks.map((d) => (
        <mesh key={d.i} position={[0, d.y, 0]}>
          <cylinderGeometry args={[d.r, d.r, dh * 0.94, 40]} />
          <meshStandardMaterial color="#9b7fd4" roughness={0.6} transparent opacity={0.88} />
        </mesh>
      ))}
      {/* contorno do cone de verdade, pra comparar com a aproximação */}
      <mesh position={[0, 0, 0]}>
        <coneGeometry args={[R, HEIGHT, 48, 1, true]} />
        <meshStandardMaterial color="#4a3320" wireframe transparent opacity={0.35} />
      </mesh>
    </group>
  )
}

export function VolumeSlicesWidget() {
  const [n, setN] = useState(6)

  const dh = HEIGHT / n
  const riemannVolume = useMemo(() => {
    let sum = 0
    for (let i = 0; i < n; i++) sum += areaAt((i + 0.5) * dh) * dh
    return sum
  }, [n, dh])

  const error = Math.abs(riemannVolume - TRUE_VOLUME)

  return (
    <div className="volume-widget">
      <div className="volume-canvas-wrap">
        <Canvas camera={{ position: [3.4, 2.2, 3.4], fov: 45 }}>
          <ambientLight intensity={0.7} />
          <directionalLight position={[4, 5, 3]} intensity={1} />
          <ConeStack n={n} />
          <OrbitControls enablePan={false} minDistance={2.5} maxDistance={7} />
        </Canvas>
        <div className="volume-canvas-hint">arraste pra girar</div>
      </div>

      <div className="riemann-controls">
        <label>
          Número de fatias: <strong>{n}</strong>
          <input type="range" min={2} max={50} value={n} onChange={(e) => setN(Number(e.target.value))} />
        </label>

        <div className="riemann-readout">
          <div>
            <MathText text={`Volume aproximado: $\\sum S(h_i)\\,\\Delta h \\approx ${riemannVolume.toFixed(4)}$`} />
          </div>
          <div>
            <MathText text={`Volume real: $\\frac{1}{3}\\pi R^2 H = ${TRUE_VOLUME.toFixed(4)}$`} />
          </div>
          <div>Erro: {error.toFixed(4)}</div>
        </div>
      </div>
    </div>
  )
}
