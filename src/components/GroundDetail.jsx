import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { SOIL_RADIUS } from '../utils/pit'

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

const ROCK_COUNT = 46
const TUFT_COUNT = 220

function scatterRing(rand, innerR, outerR) {
  const angle = rand() * Math.PI * 2
  const radius = innerR + rand() * (outerR - innerR)
  return [Math.cos(angle) * radius, Math.sin(angle) * radius]
}

function Rocks() {
  const meshRef = useRef()
  const dummy = useMemo(() => new THREE.Object3D(), [])

  const rockGeometry = useMemo(() => new THREE.IcosahedronGeometry(0.26, 0), [])

  useLayoutEffect(() => {
    if (!meshRef.current) return
    const rand = mulberry32(4242)
    for (let i = 0; i < ROCK_COUNT; i++) {
      const [x, z] = scatterRing(rand, SOIL_RADIUS + 0.4, SOIL_RADIUS + 5.5)
      const scale = 0.5 + rand() * 1.3
      dummy.position.set(x, -0.05 + rand() * 0.05, z)
      dummy.rotation.set(rand() * Math.PI, rand() * Math.PI, rand() * Math.PI)
      dummy.scale.set(scale, scale * (0.6 + rand() * 0.4), scale)
      dummy.updateMatrix()
      meshRef.current.setMatrixAt(i, dummy.matrix)
    }
    meshRef.current.instanceMatrix.needsUpdate = true
  }, [dummy])

  return (
    <instancedMesh ref={meshRef} args={[rockGeometry, null, ROCK_COUNT]} castShadow receiveShadow>
      <meshStandardMaterial color="#8a8a82" roughness={1} flatShading />
    </instancedMesh>
  )
}

function GrassTufts() {
  const meshRef = useRef()
  const dummy = useMemo(() => new THREE.Object3D(), [])

  const bladeGeometry = useMemo(() => new THREE.ConeGeometry(0.045, 0.42, 3), [])

  useLayoutEffect(() => {
    if (!meshRef.current) return
    const rand = mulberry32(777)
    for (let i = 0; i < TUFT_COUNT; i++) {
      const [x, z] = scatterRing(rand, SOIL_RADIUS + 0.1, SOIL_RADIUS + 7)
      const lean = (rand() - 0.5) * 0.5
      const scale = 0.6 + rand() * 0.9
      dummy.position.set(x, 0.18 * scale, z)
      dummy.rotation.set(lean, rand() * Math.PI * 2, lean)
      dummy.scale.set(scale, scale, scale)
      dummy.updateMatrix()
      meshRef.current.setMatrixAt(i, dummy.matrix)
    }
    meshRef.current.instanceMatrix.needsUpdate = true
  }, [dummy])

  return (
    <instancedMesh ref={meshRef} args={[bladeGeometry, null, TUFT_COUNT]} castShadow>
      <meshStandardMaterial color="#4f8a3f" roughness={0.9} />
    </instancedMesh>
  )
}

export function GroundDetail() {
  return (
    <group>
      <Rocks />
      <GrassTufts />
    </group>
  )
}
