import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { pointOnCorridor, CORRIDOR_WIDTH } from '../../utils/corridorPath'

function mulberry32(seed) {
  let a = seed
  return function () {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// Bem mais luz de verdade que os vagalumes da árvore — o corredor não tem
// nenhuma luz ambiente forte, então eles precisam carregar boa parte da
// iluminação sozinhos.
export function CorridorFireflies({ totalLength }) {
  const count = Math.max(18, Math.round(totalLength * 1.4))
  const glowRefs = useRef([])
  const lightRefs = useRef([])
  const dummy = useMemo(() => new THREE.Vector3(), [])

  const flies = useMemo(() => {
    const rand = mulberry32(9001)
    const list = []
    for (let i = 0; i < count; i++) {
      const distance = 1 + rand() * (totalLength - 2)
      const lateral = (rand() - 0.5) * (CORRIDOR_WIDTH - 0.6)
      const base = pointOnCorridor(distance, lateral).position
      list.push({
        base: [base[0], base[1] + 0.6 + rand() * 1.6, base[2]],
        speed: 0.3 + rand() * 0.4,
        phase: rand() * Math.PI * 2,
        driftRadius: 0.3 + rand() * 0.4,
        bobAmount: 0.2 + rand() * 0.3,
        lit: i % 2 === 0, // metade carrega luz de verdade — corredor precisa de mais luz que a árvore
      })
    }
    return list
  }, [count, totalLength])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    flies.forEach((fly, i) => {
      const [bx, by, bz] = fly.base
      const angle = t * fly.speed + fly.phase
      const x = bx + Math.cos(angle) * fly.driftRadius
      const z = bz + Math.sin(angle) * fly.driftRadius * 0.4
      const y = by + Math.sin(t * fly.speed * 1.6 + fly.phase) * fly.bobAmount

      const mesh = glowRefs.current[i]
      if (mesh) {
        mesh.position.set(x, y, z)
        const pulse = 0.8 + 0.2 * Math.sin(t * 3 + fly.phase)
        mesh.scale.setScalar(pulse)
      }

      if (fly.lit) {
        const light = lightRefs.current[i]
        if (light) {
          light.position.set(x, y, z)
          light.intensity = 1.1 + 0.35 * Math.sin(t * 3 + fly.phase)
        }
      }
    })
  })

  return (
    <group>
      {flies.map((fly, i) => (
        <mesh key={i} ref={(el) => (glowRefs.current[i] = el)} position={fly.base}>
          <sphereGeometry args={[0.06, 8, 8]} />
          <meshStandardMaterial color="#ffe9a8" emissive="#ffd166" emissiveIntensity={2.4} toneMapped={false} />
        </mesh>
      ))}

      {flies.map((fly, i) =>
        fly.lit ? (
          <pointLight
            key={`light-${i}`}
            ref={(el) => (lightRefs.current[i] = el)}
            position={fly.base}
            color="#ffd166"
            intensity={1.1}
            distance={6.5}
          />
        ) : null
      )}
    </group>
  )
}
