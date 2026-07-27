import { Html } from '@react-three/drei'
import { pointOnCorridor } from '../../utils/corridorPath'

const TICK_COUNT = 8
const TICK_SPACING = 1 // unidades entre cada linha de referência

export function LabAxes({ originDistance, visible }) {
  if (!visible) return null

  const origin = pointOnCorridor(originDistance, 0).position
  const axisLen = 0.9

  return (
    <group>
      {/* gizmo dos eixos, na origem escolhida */}
      <group position={origin}>
        {/* eixo X (vermelho) — lateral, de um lado pro outro da escada */}
        <mesh position={[axisLen / 2, 0.02, 0]}>
          <boxGeometry args={[axisLen, 0.03, 0.03]} />
          <meshStandardMaterial color="#e05a4e" emissive="#e05a4e" emissiveIntensity={0.6} />
        </mesh>
        <Html position={[axisLen + 0.15, 0.02, 0]} center distanceFactor={6} occlude={false}>
          <div className="lab-axis-label" style={{ color: '#e05a4e' }}>X</div>
        </Html>

        {/* eixo Y (verde) — pra cima */}
        <mesh position={[0, axisLen / 2 + 0.02, 0]}>
          <boxGeometry args={[0.03, axisLen, 0.03]} />
          <meshStandardMaterial color="#5ec978" emissive="#5ec978" emissiveIntensity={0.6} />
        </mesh>
        <Html position={[0, axisLen + 0.2, 0]} center distanceFactor={6} occlude={false}>
          <div className="lab-axis-label" style={{ color: '#5ec978' }}>Y</div>
        </Html>

        {/* eixo Z (azul) — ao longo do corredor, sentido do movimento */}
        <mesh position={[0, 0.02, -axisLen / 2]}>
          <boxGeometry args={[0.03, 0.03, axisLen]} />
          <meshStandardMaterial color="#5b9bd5" emissive="#5b9bd5" emissiveIntensity={0.6} />
        </mesh>
        <Html position={[0, 0.02, -axisLen - 0.2]} center distanceFactor={6} occlude={false}>
          <div className="lab-axis-label" style={{ color: '#5b9bd5' }}>Z</div>
        </Html>

        <pointLight position={[0, 0.6, 0]} intensity={0.5} color="#ffffff" distance={3} />
      </group>

      {/* linhas de distância ao longo da escada, marcando quanto falta do referencial */}
      {Array.from({ length: TICK_COUNT }).map((_, i) => {
        const d = (i + 1) * TICK_SPACING
        const pos = pointOnCorridor(originDistance + d, 0).position
        return (
          <group key={i} position={pos}>
            <mesh>
              <boxGeometry args={[2.6, 0.02, 0.03]} />
              <meshStandardMaterial color="#f0dcb8" emissive="#f0dcb8" emissiveIntensity={0.4} />
            </mesh>
            <Html position={[1.55, 0.15, 0]} center distanceFactor={7} occlude={false}>
              <div className="lab-tick-label">{d} m</div>
            </Html>
          </group>
        )
      })}
    </group>
  )
}
