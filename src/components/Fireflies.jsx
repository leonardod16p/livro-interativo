import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

// gerador determinístico simples (mesma semente sempre dá o mesmo resultado)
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

const COUNT = 22
const LIT_COUNT = 7 // só uma parte deles carrega luz de verdade (custo de performance)

function buildFireflies() {
  const rand = mulberry32(1234)
  const flies = []
  for (let i = 0; i < COUNT; i++) {
    const angle = rand() * Math.PI * 2
    const radius = 0.8 + rand() * 2.7
    const y = -1.2 - rand() * 4.6
    flies.push({
      base: [Math.cos(angle) * radius, y, Math.sin(angle) * radius],
      speed: 0.4 + rand() * 0.5,
      phase: rand() * Math.PI * 2,
      driftRadius: 0.25 + rand() * 0.35,
      bobAmount: 0.2 + rand() * 0.3,
      lit: i < LIT_COUNT,
    })
  }
  return flies
}

export function Fireflies() {
  const flies = useMemo(buildFireflies, [])
  const glowRefs = useRef([])
  const lightRefs = useRef([])
  const dummy = useMemo(() => new THREE.Vector3(), [])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    flies.forEach((fly, i) => {
      const [bx, by, bz] = fly.base
      const angle = t * fly.speed + fly.phase
      const x = bx + Math.cos(angle) * fly.driftRadius
      const z = bz + Math.sin(angle) * fly.driftRadius
      const y = by + Math.sin(t * fly.speed * 1.6 + fly.phase) * fly.bobAmount

      const mesh = glowRefs.current[i]
      if (mesh) {
        mesh.position.set(x, y, z)
        const pulse = 0.75 + 0.25 * Math.sin(t * 3 + fly.phase)
        mesh.scale.setScalar(pulse)
      }

      if (fly.lit) {
        const light = lightRefs.current[i]
        if (light) {
          light.position.set(x, y, z)
          light.intensity = 0.55 + 0.25 * Math.sin(t * 3 + fly.phase)
        }
      }
    })
  })

  return (
    <group>
      {flies.map((fly, i) => (
        <mesh
          key={i}
          ref={(el) => (glowRefs.current[i] = el)}
          position={fly.base}
        >
          <sphereGeometry args={[0.055, 8, 8]} />
          <meshStandardMaterial
            color="#ffe9a8"
            emissive="#ffd166"
            emissiveIntensity={2.2}
            toneMapped={false}
          />
        </mesh>
      ))}

      {flies
        .filter((f) => f.lit)
        .map((fly, i) => (
          <pointLight
            key={`light-${i}`}
            ref={(el) => (lightRefs.current[i] = el)}
            position={fly.base}
            color="#ffd166"
            intensity={0.6}
            distance={4.5}
          />
        ))}
    </group>
  )
}
