import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { pointOnCorridor } from '../../utils/corridorPath'

const DROP_DURATION = 1.1
const EMBED_DURATION = 0.5
const HEIGHT_SCALE = 0.55 // 1m real de queda = 0.55 unidades de cena (senão fica alto demais no corredor)
const DEPTH_VISUAL_SCALE = 3.5 // exagera a profundidade de penetração pra ficar visível

function easeInQuad(t) {
  return t * t
}
function easeOutQuad(t) {
  return t * (2 - t)
}

// phase: 'idle' | 'falling' | 'landed' | 'embedding' | 'resting'
export function EnergyRig({ originDistance, phase, heightM, depthM, onAnimDone }) {
  const brickRef = useRef()
  const elapsed = useRef(0)
  const lastPhase = useRef(null)
  const done = useRef(false)

  const basePos = useMemo(() => pointOnCorridor(originDistance, -1.15).position, [originDistance])
  const stakeTopY = basePos[1] + 0.5

  useFrame((_, delta) => {
    if (phase !== lastPhase.current) {
      elapsed.current = 0
      lastPhase.current = phase
      done.current = false
    }
    if (!brickRef.current) return

    const h = heightM ?? 1
    const d = depthM ?? 0.05

    if (phase === 'idle') {
      brickRef.current.position.set(basePos[0], stakeTopY + 0.11 + h * HEIGHT_SCALE, basePos[2])
    } else if (phase === 'falling') {
      elapsed.current += delta
      const t = Math.min(1, elapsed.current / DROP_DURATION)
      const y = stakeTopY + 0.11 + h * HEIGHT_SCALE * (1 - easeInQuad(t))
      brickRef.current.position.set(basePos[0], y, basePos[2])
      if (t >= 1 && !done.current) {
        done.current = true
        onAnimDone?.()
      }
    } else if (phase === 'landed') {
      brickRef.current.position.set(basePos[0], stakeTopY + 0.11, basePos[2])
    } else if (phase === 'embedding') {
      elapsed.current += delta
      const t = Math.min(1, elapsed.current / EMBED_DURATION)
      const y = stakeTopY + 0.11 - d * DEPTH_VISUAL_SCALE * easeOutQuad(t)
      brickRef.current.position.set(basePos[0], y, basePos[2])
      if (t >= 1 && !done.current) {
        done.current = true
        onAnimDone?.()
      }
    } else if (phase === 'resting') {
      brickRef.current.position.set(basePos[0], stakeTopY + 0.11 - d * DEPTH_VISUAL_SCALE, basePos[2])
    }
  })

  return (
    <group>
      {/* base/solo */}
      <mesh position={[basePos[0], basePos[1] - 0.06, basePos[2]]}>
        <cylinderGeometry args={[0.4, 0.42, 0.12, 16]} />
        <meshStandardMaterial color="#4a3320" roughness={1} />
      </mesh>

      {/* estaca */}
      <mesh position={[basePos[0], stakeTopY - 0.25, basePos[2]]}>
        <cylinderGeometry args={[0.11, 0.13, 0.5, 10]} />
        <meshStandardMaterial color="#6b4d34" roughness={0.9} />
      </mesh>

      {/* tijolo */}
      <mesh ref={brickRef} castShadow>
        <boxGeometry args={[0.38, 0.22, 0.26]} />
        <meshStandardMaterial color="#a4503a" roughness={0.85} />
      </mesh>

      <pointLight position={[basePos[0], basePos[1] + 1.6, basePos[2]]} intensity={0.7} color="#ffe0b0" distance={4.5} />
    </group>
  )
}
