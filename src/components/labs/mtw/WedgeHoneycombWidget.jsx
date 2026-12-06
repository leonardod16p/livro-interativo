import { useMemo, useState } from 'react'
import { OrbitControls, Line } from '@react-three/drei'
import * as THREE from 'three'
import { MathText } from '../../../utils/MathText'
import { ViewportCanvas } from '../primitives/ViewportCanvas'
import { Arrow3D } from '../primitives/Arrow3D'

// Colmeia 3D de 2-formas: duas famílias de planos verticais (paralelos ao eixo Y/z_math)
// que se cruzam formando tubos retos:
// alpha = dx
// beta_theta = cos(theta) dx + sin(theta) dy
// No Three.js usamos: X = x, Y = z_math, Z = -y (mão direita preservada).

function AlphaSheets() {
  const offsets = [-1.2, -0.6, 0, 0.6, 1.2]
  return (
    <group>
      {offsets.map((x) => (
        <mesh key={`a-${x}`} position={[x, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[2.8, 2.2]} />
          <meshBasicMaterial color="#e8a33d" transparent opacity={0.14} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      ))}
    </group>
  )
}

function BetaSheets({ thetaRad }) {
  const offsets = [-1.2, -0.6, 0, 0.6, 1.2]
  // Normal de cos(theta) dx + sin(theta) dy no espaço Three.js (x, z, -y) tem direção (cos, 0, -sin)
  // Um plano originalmente com normal (0, 0, 1) rotacionado em Y por (Math.PI/2 - theta) fica perpendicular ao vetor (cos, 0, -sin)
  const rotY = Math.PI / 2 - thetaRad
  const nx = Math.cos(thetaRad)
  const nz = -Math.sin(thetaRad)

  return (
    <group>
      {offsets.map((c) => (
        <mesh key={`b-${c}`} position={[c * nx, 0, c * nz]} rotation={[0, rotY, 0]}>
          <planeGeometry args={[2.8, 2.2]} />
          <meshBasicMaterial color="#4fc3e0" transparent opacity={0.14} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      ))}
    </group>
  )
}

function HoneycombTubes({ thetaRad, swapped }) {
  const sinT = Math.sin(thetaRad)
  if (Math.abs(sinT) < 0.08) return null

  const tubeLines = []
  const vals = [-0.9, -0.3, 0.3, 0.9]
  const color = swapped ? '#d45c9b' : '#5ccf9b'

  for (const a of vals) {
    for (const b of vals) {
      // Interseção de x = a e cos(theta)*x + sin(theta)*y = b => y = (b - a*cos)/sin
      const yMath = (b - a * Math.cos(thetaRad)) / sinT
      if (Math.abs(yMath) > 1.35) continue
      const zThree = -yMath
      tubeLines.push(
        <Line
          key={`t-${a}-${b}`}
          points={[
            [a, -1.15, zThree],
            [a, 1.15, zThree],
          ]}
          color={color}
          lineWidth={1.6}
          transparent
          opacity={0.75}
        />
      )
    }
  }

  return <group>{tubeLines}</group>
}

function OrientedSurfacePatch({ tiltRad, flipOrientation }) {
  // Retalho de superfície quadrada no centro, inclinável ao redor do eixo X.
  // Pintura frente/verso distinta para evidenciar a orientação da superfície.
  const sign = flipOrientation ? -1 : 1
  const normalDir = [0, sign * Math.cos(tiltRad), sign * Math.sin(tiltRad)]

  // Par tangente ordenado (a, b) sobre a superfície inclinada
  const aEnd = [0.68, 0, 0]
  const bEnd = [0, -0.68 * Math.sin(tiltRad), 0.68 * Math.cos(tiltRad)]
  const bSigned = flipOrientation ? [0, 0.68 * Math.sin(tiltRad), -0.68 * Math.cos(tiltRad)] : bEnd

  return (
    <group>
      <group rotation={[tiltRad, 0, 0]}>
        <mesh position={[0, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.6, 1.6]} />
          <meshStandardMaterial
            color={flipOrientation ? '#e07a5f' : '#3d9970'}
            transparent
            opacity={0.62}
            side={THREE.FrontSide}
            roughness={0.55}
          />
        </mesh>
        <mesh position={[0, -0.004, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.6, 1.6]} />
          <meshStandardMaterial
            color={flipOrientation ? '#3d9970' : '#e07a5f'}
            transparent
            opacity={0.62}
            side={THREE.FrontSide}
            roughness={0.55}
          />
        </mesh>
      </group>

      {/* Par tangente ordenado (a, b) no plano da superfície */}
      <Arrow3D from={[0, 0, 0]} to={aEnd} color="#e8a33d" shaftRadius={0.022} headRadius={0.055} headLength={0.13} />
      <Arrow3D from={[0, 0, 0]} to={bSigned} color="#4fc3e0" shaftRadius={0.022} headRadius={0.055} headLength={0.13} />

      {/* Normal orientada da superfície S */}
      <Arrow3D
        origin={[0, 0, 0]}
        dir={normalDir}
        length={0.78}
        color={flipOrientation ? '#e07a5f' : '#5ccf9b'}
        shaftRadius={0.028}
        headRadius={0.072}
        headLength={0.16}
      />
    </group>
  )
}

export function WedgeHoneycombWidget() {
  const [angleDeg, setAngleDeg] = useState(90)
  const [tiltDeg, setTiltDeg] = useState(20)
  const [swapped, setSwapped] = useState(false)
  const [flipS, setFlipS] = useState(false)

  const thetaRad = (angleDeg * Math.PI) / 180
  const tiltRad = (tiltDeg * Math.PI) / 180

  const orderSign = swapped ? -1 : 1
  const surfaceSign = flipS ? -1 : 1
  const patchArea = 1.6 * 1.6
  const flux = orderSign * surfaceSign * Math.sin(thetaRad) * Math.cos(tiltRad) * patchArea

  return (
    <div className="volume-widget">
      <ViewportCanvas camera={{ position: [3.2, 2.3, 3.2], fov: 45 }} height={320}>
        <ambientLight intensity={0.75} />
        <directionalLight position={[4, 6, 4]} intensity={1.05} />
        <AlphaSheets />
        <BetaSheets thetaRad={thetaRad} />
        <HoneycombTubes thetaRad={thetaRad} swapped={swapped} />
        <OrientedSurfacePatch tiltRad={tiltRad} flipOrientation={flipS} />
        <OrbitControls enablePan={false} minDistance={2.5} maxDistance={7.5} />
      </ViewportCanvas>

      <div className="riemann-controls">
        <div className="mtw-inline-actions">
          <button
            type="button"
            className={`mtw-toggle-btn ${swapped ? 'active' : ''}`}
            onClick={() => setSwapped((s) => !s)}
          >
            {swapped ? 'Ordem: β ∧ α (−)' : 'Trocar ordem: α ∧ β → β ∧ α'}
          </button>
          <button
            type="button"
            className={`mtw-toggle-btn ${flipS ? 'active' : ''}`}
            onClick={() => setFlipS((f) => !f)}
          >
            {flipS ? 'Orientação de S: invertida (−n)' : 'Inverter orientação de S'}
          </button>
        </div>

        <label>
          Ângulo θ entre α e β: <strong>{angleDeg}°</strong>
          <input
            type="range"
            min={0}
            max={180}
            step={5}
            value={angleDeg}
            onChange={(e) => setAngleDeg(Number(e.target.value))}
          />
        </label>

        <label>
          Inclinação da superfície S: <strong>{tiltDeg}°</strong>
          <input
            type="range"
            min={0}
            max={90}
            step={2}
            value={tiltDeg}
            onChange={(e) => setTiltDeg(Number(e.target.value))}
          />
        </label>

        <div className="riemann-readout">
          <div>
            <MathText
              text={
                swapped
                  ? `$\\beta_\\theta \\wedge \\alpha = -\\sin(${angleDeg}^\\circ)\\,dx \\wedge dy$`
                  : `$\\alpha \\wedge \\beta_\\theta = \\sin(${angleDeg}^\\circ)\\,dx \\wedge dy$`
              }
            />
          </div>
          <div>
            <MathText
              text={`Avaliação ordenada: $(\\alpha \\wedge \\beta)(a,b) = \\alpha(a)\\beta(b) - \\alpha(b)\\beta(a)$`}
            />
          </div>
          <div>
            <MathText text={`Fluxo orientado atravessando $S$: $\\iint_S \\eta \\approx ${flux.toFixed(3)}$`} />
          </div>
          <div className="mtw-note-line">
            {Math.abs(Math.sin(thetaRad)) < 0.08
              ? 'Em θ = 0° ou 180°, α e β ficam paralelas: os tubos colapsam e α ∧ α = 0!'
              : 'Trocar α ∧ β ↔ β ∧ α mantém os mesmos tubos no espaço e inverte o sinal da contagem.'}
          </div>
        </div>
      </div>
    </div>
  )
}
