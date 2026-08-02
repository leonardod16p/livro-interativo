import { useMemo, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, Line } from '@react-three/drei'
import * as THREE from 'three'
import { MathText } from '../../utils/MathText'

const DOMAIN = Math.PI // x, y ∈ [-π, π]
const Z_MAX = 2 // altura visual do plano de corte

function f(x, y) {
  return 1 + 0.6 * Math.sin(x) * Math.cos(y)
}

// área(x) = ∫_{-π}^{π} f(x,y) dy, calculada numericamente
function areaAt(x, steps = 120) {
  const dy = (2 * DOMAIN) / steps
  let sum = 0
  for (let i = 0; i < steps; i++) {
    const y = -DOMAIN + (i + 0.5) * dy
    sum += f(x, y) * dy
  }
  return sum
}

function useSurfaceGeometry(segments = 46) {
  return useMemo(() => {
    const positions = []
    const indices = []
    const step = (2 * DOMAIN) / segments

    for (let j = 0; j <= segments; j++) {
      const y = -DOMAIN + j * step
      for (let i = 0; i <= segments; i++) {
        const x = -DOMAIN + i * step
        positions.push(x, f(x, y), y)
      }
    }
    for (let j = 0; j < segments; j++) {
      for (let i = 0; i < segments; i++) {
        const a = j * (segments + 1) + i
        const b = a + 1
        const c = a + (segments + 1)
        const d = c + 1
        indices.push(a, c, b, b, c, d)
      }
    }

    const geo = new THREE.BufferGeometry()
    geo.setIndex(indices)
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
    geo.computeVertexNormals()
    return geo
  }, [segments])
}

function CrossSectionLine({ x0 }) {
  const points = useMemo(() => {
    const pts = []
    const steps = 64
    for (let i = 0; i <= steps; i++) {
      const y = -DOMAIN + (i / steps) * 2 * DOMAIN
      pts.push([x0, f(x0, y), y])
    }
    return pts
  }, [x0])

  return <Line points={points} color="#e8a33d" lineWidth={3} />
}

function Scene({ x0, geometry }) {
  return (
    <>
      <ambientLight intensity={0.7} />
      <directionalLight position={[4, 5, 3]} intensity={1} />

      <mesh geometry={geometry}>
        <meshStandardMaterial color="#9b7fd4" roughness={0.55} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={geometry}>
        <meshBasicMaterial color="#3a2860" wireframe transparent opacity={0.18} />
      </mesh>

      {/* plano de corte, paralelo ao eixo YZ, na posição x0 */}
      <mesh position={[x0, Z_MAX / 2, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[2 * DOMAIN, Z_MAX]} />
        <meshBasicMaterial color="#4fc3e0" transparent opacity={0.2} side={THREE.DoubleSide} />
      </mesh>

      <CrossSectionLine x0={x0} />
      <OrbitControls enablePan={false} minDistance={3} maxDistance={9} />
    </>
  )
}

function AreaGraph({ x0 }) {
  const points = useMemo(() => {
    const n = 60
    const arr = []
    for (let i = 0; i <= n; i++) {
      const x = -DOMAIN + (i / n) * 2 * DOMAIN
      arr.push([x, areaAt(x)])
    }
    return arr
  }, [])

  const maxA = Math.max(...points.map((p) => p[1])) * 1.1
  const W = 380
  const H = 130
  const PAD = 26

  const xToPx = (x) => PAD + ((x + DOMAIN) / (2 * DOMAIN)) * (W - PAD * 2)
  const aToPx = (a) => H - 18 - (a / maxA) * (H - 34)

  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${xToPx(p[0])} ${aToPx(p[1])}`).join(' ')

  const fillPoints = points.filter((p) => p[0] <= x0)
  const fillPath =
    fillPoints.length > 1
      ? `M ${xToPx(fillPoints[0][0])} ${H - 18} ` +
        fillPoints.map((p) => `L ${xToPx(p[0])} ${aToPx(p[1])}`).join(' ') +
        ` L ${xToPx(fillPoints[fillPoints.length - 1][0])} ${H - 18} Z`
      : ''

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="area-graph-svg">
      <line x1={PAD} y1={H - 18} x2={W - PAD} y2={H - 18} stroke="#6b4d34" strokeWidth="1.5" />
      {fillPath && <path d={fillPath} fill="rgba(79,195,224,0.3)" />}
      <path d={linePath} fill="none" stroke="#7a5ea8" strokeWidth="2" />
      <line x1={xToPx(x0)} y1={10} x2={xToPx(x0)} y2={H - 18} stroke="#e8a33d" strokeWidth="2" />
      <circle cx={xToPx(x0)} cy={aToPx(areaAt(x0))} r={4} fill="#e8a33d" />
    </svg>
  )
}

export function IteratedIntegralWidget() {
  const [x0, setX0] = useState(0)
  const geometry = useSurfaceGeometry()
  const area = areaAt(x0)

  const partialDouble = useMemo(() => {
    const steps = 80
    const dx = (x0 + DOMAIN) / steps
    let sum = 0
    for (let i = 0; i < steps; i++) sum += areaAt(-DOMAIN + (i + 0.5) * dx) * dx
    return sum
  }, [x0])

  return (
    <div className="volume-widget">
      <div className="volume-canvas-wrap">
        <Canvas camera={{ position: [5, 3.4, 5], fov: 45 }}>
          <Scene x0={x0} geometry={geometry} />
        </Canvas>
        <div className="volume-canvas-hint">arraste pra girar</div>
      </div>

      <div className="riemann-controls">
        <label>
          x₀ = <strong>{x0.toFixed(2)}</strong>
          <input
            type="range"
            min={-DOMAIN}
            max={DOMAIN}
            step={0.02}
            value={x0}
            onChange={(e) => setX0(Number(e.target.value))}
          />
        </label>

        <AreaGraph x0={x0} />

        <div className="riemann-readout">
          <div>
            <MathText text={`$\\text{área}(x_0) = \\int_{-\\pi}^{\\pi} f(x_0,y)\\,dy \\approx ${area.toFixed(3)}$`} />
          </div>
          <div>
            <MathText text={`Integral dupla acumulada até $x_0$: $\\approx ${partialDouble.toFixed(3)}$`} />
          </div>
        </div>
      </div>
    </div>
  )
}
