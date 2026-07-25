import { useMemo } from 'react'
import * as THREE from 'three'
import { branchCenterAt, branchRadiusAt, pointOnBranchPath, BRANCH_PATH } from '../utils/branchPaths'
import { createBarkTexture } from '../utils/proceduralTextures'
import { WorldMarker } from './WorldMarker'
import { Walkway } from './Walkway'

const CENTERLINE_SAMPLES = 24

function useBranchTubeGeometry(branch) {
  return useMemo(() => {
    const points = []
    for (let i = 0; i < CENTERLINE_SAMPLES; i++) {
      const u = i / (CENTERLINE_SAMPLES - 1)
      points.push(new THREE.Vector3(...branchCenterAt(branch, u)))
    }
    const curve = new THREE.CatmullRomCurve3(points)

    // raio variável (afina da base pra ponta) — TubeGeometry não aceita
    // raio variável nativamente, então construímos manualmente puxando
    // radialSegments em cada anel ao longo da curva.
    const tubularSegments = 90
    const radialSegments = 10
    const frames = curve.computeFrenetFrames(tubularSegments, false)
    const geometry = new THREE.BufferGeometry()
    const positions = []
    const normals = []
    const uvs = []
    const indices = []

    for (let i = 0; i <= tubularSegments; i++) {
      const u = i / tubularSegments
      const center = curve.getPointAt(u)
      const radius = branchRadiusAt(u)
      const normal = frames.normals[i]
      const binormal = frames.binormals[i]

      for (let j = 0; j <= radialSegments; j++) {
        const angle = (j / radialSegments) * Math.PI * 2
        const sin = Math.sin(angle)
        const cos = -Math.cos(angle)

        const nx = cos * normal.x + sin * binormal.x
        const ny = cos * normal.y + sin * binormal.y
        const nz = cos * normal.z + sin * binormal.z

        positions.push(center.x + radius * nx, center.y + radius * ny, center.z + radius * nz)
        normals.push(nx, ny, nz)
        uvs.push(u * 4, j / radialSegments)
      }
    }

    for (let i = 0; i < tubularSegments; i++) {
      for (let j = 0; j < radialSegments; j++) {
        const a = i * (radialSegments + 1) + j
        const b = (i + 1) * (radialSegments + 1) + j
        const c = (i + 1) * (radialSegments + 1) + j + 1
        const d = i * (radialSegments + 1) + j + 1
        indices.push(a, b, d)
        indices.push(b, c, d)
      }
    }

    geometry.setIndex(indices)
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
    geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3))
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))

    return geometry
  }, [branch])
}

export function BranchTrunk({ branch }) {
  const geometry = useBranchTubeGeometry(branch)
  const barkMap = useMemo(() => createBarkTexture({ seed: branch.id.length * 13 + 5 }), [branch.id])

  const pathFn = useMemo(() => (u, lateral) => pointOnBranchPath(branch, u, lateral), [branch])

  return (
    <group>
      <mesh geometry={geometry} castShadow receiveShadow>
        <meshStandardMaterial map={barkMap} color="#6d5240" roughness={0.95} />
      </mesh>

      <Walkway pathFn={pathFn} segments={140} pathWidth={BRANCH_PATH.pathWidth} />

      {branch.subPhases.map((sub) => (
        <WorldMarker
          key={sub.id}
          phase={sub}
          position={pointOnBranchPath(branch, sub.t, 0).position}
          subtitle={branch.title}
        />
      ))}
    </group>
  )
}
