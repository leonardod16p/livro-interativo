import { useMemo } from 'react'
import { Sky } from '@react-three/drei'
import * as THREE from 'three'
import Roots from './tree/Roots'
import Trunk from './tree/Trunk'
import Branches from './tree/Branches'
import Leaves from './tree/Leaves'
import { LeafLabels } from './tree/LeafLabels'
import { Character } from './Character'
import { CameraRig } from './CameraRig'
import { WorldMarker } from './WorldMarker'
import { Walkway } from './Walkway'
import { Fireflies } from './Fireflies'
import { BranchTrunk } from './BranchTrunk'
import { GroundDetail } from './GroundDetail'
import { BRANCHES } from '../data/branches'
import { PHASES } from '../data/phases'
import { useGameStore } from '../state/useGameStore'
import { createSoilTexture, createGrassTexture } from '../utils/proceduralTextures'
import { SOIL_RADIUS, SOIL_BOTTOM_RATIO, SOIL_DEPTH } from '../utils/pit'

const SUN_POSITION = [60, 45, 30]

// Monte de terra irregular ao redor da base do tronco — sem ele, o tronco
// parece "flutuar" apoiado só nas raízes finas, sobre o vazio do buraco.
// É um cone com os vértices levemente perturbados (não perfeitamente liso)
// pra parecer terra empilhada de verdade, não uma forma geométrica.
function buildMoundGeometry() {
  const topRadius = 1.0
  const bottomRadius = 1.35
  const height = 1.1
  const radialSegments = 20
  const heightSegments = 4

  const geo = new THREE.CylinderGeometry(topRadius, bottomRadius, height, radialSegments, heightSegments, true)
  const pos = geo.attributes.position
  let seed = 91

  const rand = () => {
    seed = (seed * 16807) % 2147483647
    return (seed / 2147483647)
  }

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    const y = pos.getY(i)
    const z = pos.getZ(i)
    const angle = Math.atan2(z, x)
    const radius = Math.hypot(x, z)
    const bump = 1 + (rand() - 0.5) * 0.22
    const newRadius = radius * bump
    pos.setX(i, Math.cos(angle) * newRadius)
    pos.setZ(i, Math.sin(angle) * newRadius)
    pos.setY(i, y + (rand() - 0.5) * 0.18)
  }
  geo.computeVertexNormals()
  return geo
}

export function Scene({ playChime, playStep }) {
  const revealedIds = useGameStore((s) => s.revealedLeafIds)
  const revealedLeafIds = useMemo(() => new Set(revealedIds), [revealedIds])

  const soilMap = useMemo(() => {
    const tex = createSoilTexture()
    tex.repeat.set(4, 4)
    tex.needsUpdate = true
    return tex
  }, [])

  const grassMap = useMemo(() => {
    const tex = createGrassTexture()
    tex.repeat.set(24, 24)
    tex.needsUpdate = true
    return tex
  }, [])

  const moundGeometry = useMemo(() => buildMoundGeometry(), [])

  return (
    <>
      <Sky
        sunPosition={SUN_POSITION}
        turbidity={6}
        rayleigh={1.4}
        mieCoefficient={0.006}
        mieDirectionalG={0.8}
      />
      <fog attach="fog" args={['#bcd9f0', 22, 55]} />

      <ambientLight intensity={0.8} />
      <directionalLight
        position={SUN_POSITION}
        intensity={2.2}
        color="#fff3d6"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-20}
        shadow-camera-right={20}
        shadow-camera-top={20}
        shadow-camera-bottom={-20}
        shadow-camera-far={80}
      />
      <hemisphereLight args={['#bcd9f0', '#3f6b3a', 0.5]} />
      <pointLight position={[0, -4, 6]} intensity={0.35} color="#a1887f" distance={20} />

      <group position={[0, -2.5, 0]}>
        {/* grama ao redor, com um vão no meio pra vitrine de solo */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]} receiveShadow>
          <ringGeometry args={[SOIL_RADIUS, 60, 64]} />
          <meshStandardMaterial map={grassMap} roughness={1} side={THREE.DoubleSide} />
        </mesh>

        <GroundDetail />

        {/* parede do buraco de terra — opaca, a raposa anda por dentro dele agora.
            Tem um leve brilho próprio (emissive) pra nunca ficar 100% preta,
            mesmo nos pontos mais longe das luzes. */}
        <mesh position={[0, -SOIL_DEPTH / 2 + 0.05, 0]} receiveShadow>
          <cylinderGeometry args={[SOIL_RADIUS, SOIL_RADIUS * SOIL_BOTTOM_RATIO, SOIL_DEPTH, 48, 1, true]} />
          <meshStandardMaterial
            map={soilMap}
            color="#8d6e63"
            emissive="#3a281d"
            emissiveIntensity={0.6}
            roughness={1}
            side={THREE.DoubleSide}
          />
        </mesh>

        <mesh position={[0, -SOIL_DEPTH + 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[SOIL_RADIUS * SOIL_BOTTOM_RATIO, 48]} />
          <meshStandardMaterial
            map={soilMap}
            color="#4a352c"
            emissive="#2a1c14"
            emissiveIntensity={0.5}
            roughness={1}
          />
        </mesh>

        <mesh position={[0, -0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[SOIL_RADIUS - 0.15, SOIL_RADIUS + 0.05, 64]} />
          <meshStandardMaterial color="#1b1310" roughness={1} />
        </mesh>

        <Roots withering={false} />

        {/* monte de terra ancorando visualmente a base do tronco — sem isso
            ele parecia flutuar, apoiado só nas raízes finas */}
        <mesh geometry={moundGeometry} position={[0, -0.45, 0]} receiveShadow castShadow>
          <meshStandardMaterial map={soilMap} color="#7a5a48" roughness={1} />
        </mesh>

        <Trunk withering={false} />
        <Branches withering={false} />
        <Leaves revealedLeafIds={revealedLeafIds} withering={false} />
        <LeafLabels />
        <Walkway />

        {BRANCHES.map((branch) => (
          <BranchTrunk key={branch.id} branch={branch} />
        ))}

        {/* luzes do buraco — espalhadas perto da parede, não só no centro,
            pra iluminar bem os cantos também */}
        <pointLight position={[0, -6.0, 0]} intensity={1.4} color="#e8a33d" distance={9} />
        <pointLight position={[0, -3.2, 2.8]} intensity={1.0} color="#fff3d6" distance={8} />
        <pointLight position={[0, -3.2, -2.8]} intensity={1.0} color="#fff3d6" distance={8} />
        <pointLight position={[2.8, -3.2, 0]} intensity={0.85} color="#fff3d6" distance={8} />
        <pointLight position={[-2.8, -3.2, 0]} intensity={0.85} color="#fff3d6" distance={8} />
        <pointLight position={[0, -0.5, 0]} intensity={0.7} color="#bcd9f0" distance={7} />
        <Fireflies />

        {PHASES.map((phase) => (
          <WorldMarker key={phase.id} phase={phase} />
        ))}

        <Character playChime={playChime} playStep={playStep} />
      </group>

      <CameraRig />
    </>
  )
}
