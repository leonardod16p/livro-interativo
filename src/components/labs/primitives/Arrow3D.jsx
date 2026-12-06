import { useMemo } from 'react'
import * as THREE from 'three'

const UP = new THREE.Vector3(0, 1, 0)

/**
 * Seta 3D reutilizável para vetores tangentes, normais de superfície
 * e orientação de bordas. Aceita `from`+`to` ou `origin`+`dir`+`length`.
 */
export function Arrow3D({
  from,
  to,
  origin = [0, 0, 0],
  dir = [0, 1, 0],
  length,
  color = '#e8a33d',
  shaftRadius = 0.025,
  headRadius = 0.068,
  headLength = 0.16,
  opacity = 1,
}) {
  const geom = useMemo(() => {
    const start = new THREE.Vector3(...(from ?? origin))
    const vec = to
      ? new THREE.Vector3(...to).sub(start)
      : new THREE.Vector3(...dir).normalize().multiplyScalar(length ?? 1)

    const totalLen = vec.length()
    if (totalLen < 1e-4) return null

    const unit = vec.clone().normalize()
    const quat = new THREE.Quaternion().setFromUnitVectors(UP, unit)

    const effHeadLen = Math.min(headLength, totalLen * 0.45)
    const shaftLen = Math.max(0.001, totalLen - effHeadLen)
    const shaftCenter = start.clone().addScaledVector(unit, shaftLen * 0.5)
    const headCenter = start.clone().addScaledVector(unit, shaftLen + effHeadLen * 0.5)

    return {
      quat,
      shaftLen,
      effHeadLen,
      shaftPos: [shaftCenter.x, shaftCenter.y, shaftCenter.z],
      headPos: [headCenter.x, headCenter.y, headCenter.z],
    }
  }, [from, to, origin, dir, length, headLength])

  if (!geom) return null

  const transparent = opacity < 1

  return (
    <group>
      <mesh position={geom.shaftPos} quaternion={geom.quat}>
        <cylinderGeometry args={[shaftRadius, shaftRadius, geom.shaftLen, 12]} />
        <meshStandardMaterial color={color} roughness={0.45} transparent={transparent} opacity={opacity} />
      </mesh>
      <mesh position={geom.headPos} quaternion={geom.quat}>
        <coneGeometry args={[headRadius, geom.effHeadLen, 14]} />
        <meshStandardMaterial color={color} roughness={0.4} transparent={transparent} opacity={opacity} />
      </mesh>
    </group>
  )
}
