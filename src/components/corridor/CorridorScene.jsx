import { useMemo } from 'react'
import { Html } from '@react-three/drei'
import * as THREE from 'three'
import { CorridorCharacter } from './CorridorCharacter'
import { CorridorCameraRig } from './CorridorCameraRig'
import { CorridorFireflies } from './CorridorFireflies'
import { LabAxes } from './LabAxes'
import { EnergyRig } from './EnergyRig'
import { Walkway } from '../Walkway'
import { createBarkTexture } from '../../utils/proceduralTextures'
import { MathText } from '../../utils/MathText'
import {
  pointOnCorridor,
  corridorTotalLength,
  ENTRY_LENGTH,
  SEGMENT_LENGTH,
  CORRIDOR_WIDTH,
} from '../../utils/corridorPath'

const WALL_HEIGHT = 3.4
const WALL_THICKNESS = 0.2

function useInclinedTransform(fromDistance, toDistance) {
  return useMemo(() => {
    const start = new THREE.Vector3(...pointOnCorridor(fromDistance, 0).position)
    const end = new THREE.Vector3(...pointOnCorridor(toDistance, 0).position)
    const mid = start.clone().lerp(end, 0.5)
    const dir = end.clone().sub(start)
    const length = dir.length()
    dir.normalize()
    const quaternion = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir)
    return { mid, quaternion, length }
  }, [fromDistance, toDistance])
}

function Wall({ side, totalLength, map }) {
  const { mid, quaternion, length } = useInclinedTransform(0, totalLength)
  const halfWidth = CORRIDOR_WIDTH / 2

  return (
    <group position={mid} quaternion={quaternion}>
      <mesh position={[side * (halfWidth + WALL_THICKNESS / 2), WALL_HEIGHT / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[WALL_THICKNESS, WALL_HEIGHT, length]} />
        <meshStandardMaterial map={map} color="#7a5a40" roughness={0.95} />
      </mesh>
    </group>
  )
}

function Floor({ totalLength, map }) {
  const { mid, quaternion, length } = useInclinedTransform(0, totalLength)

  return (
    <group position={mid} quaternion={quaternion}>
      <mesh position={[0, -0.06, 0]} receiveShadow>
        <boxGeometry args={[CORRIDOR_WIDTH + WALL_THICKNESS * 2, 0.12, length]} />
        <meshStandardMaterial map={map} color="#5c4530" roughness={0.95} />
      </mesh>
    </group>
  )
}

function TextPanel({ page, index }) {
  const side = index % 2 === 0 ? -1 : 1
  const centerDistance = ENTRY_LENGTH + index * SEGMENT_LENGTH + SEGMENT_LENGTH / 2
  // perto da beirada da escada (não lá na parede, longe) — a placa fica
  // fincada no próprio caminho que a raposa percorre
  const lateral = side * (CORRIDOR_WIDTH / 2 - 0.5)
  const { position, yaw } = pointOnCorridor(centerDistance, lateral)

  const postHeight = 1.85
  const boardY = postHeight + 0.05

  return (
    <group position={position} rotation={[0, yaw, 0]}>
      {/* poste de madeira fincado na escada */}
      <mesh position={[0, postHeight / 2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.055, 0.09, postHeight, 8]} />
        <meshStandardMaterial color="#4a3320" roughness={0.95} />
      </mesh>

      {/* moldura de madeira da placa, virada um pouco pro centro do corredor */}
      <mesh position={[0, boardY, 0]} rotation={[0, side > 0 ? 0.22 : -0.22, 0]} castShadow>
        <boxGeometry args={[1.85, 1.15, 0.08]} />
        <meshStandardMaterial color="#6b4d34" roughness={0.85} />
      </mesh>

      <pointLight position={[0, boardY + 0.4, side * -0.4]} intensity={0.5} color="#e8a33d" distance={3.5} />

      <Html position={[0, boardY, side * 0.05]} center distanceFactor={5.5} occlude={false}>
        <div className="corridor-panel">
          <div className="corridor-panel-title">{page.title}</div>
          <div className="corridor-panel-body">
            <MathText text={page.body} />
          </div>
        </div>
      </Html>
    </group>
  )
}

export function CorridorScene({
  lesson,
  distance,
  onDistanceChange,
  distanceRef,
  frozen,
  playStep,
  labVisible,
  labType,
  labOriginDistance,
  energyState,
}) {
  const totalLength = corridorTotalLength(lesson.pages.length)
  const wallMap = useMemo(() => createBarkTexture({ base: '#8d6a4a', dark: '#4a3320', light: '#a9805c', seed: 88 }), [])
  const floorMap = useMemo(() => createBarkTexture({ base: '#6b4d34', dark: '#3a2818', light: '#8a6547', seed: 15 }), [])

  const pathFn = useMemo(() => (t, lateral) => pointOnCorridor(t * totalLength, lateral), [totalLength])

  return (
    <>
      <fog attach="fog" args={['#1a1108', 16, 40]} />
      <ambientLight intensity={0.72} />
      <hemisphereLight args={['#d9b382', '#2a1c10', 0.5]} />
      <directionalLight position={[6, 10, -4]} intensity={0.9} color="#ffe0b0" castShadow />

      <Floor totalLength={totalLength} map={floorMap} />
      <Wall side={-1} totalLength={totalLength} map={wallMap} />
      <Wall side={1} totalLength={totalLength} map={wallMap} />
      <Walkway pathFn={pathFn} segments={140} pathWidth={CORRIDOR_WIDTH - 0.6} color="#5c4530" />
      <CorridorFireflies totalLength={totalLength} />
      {labOriginDistance != null && labType === 'kinematics' && (
        <LabAxes originDistance={labOriginDistance} visible={labVisible} />
      )}
      {labOriginDistance != null && labType === 'energy' && labVisible && (
        <EnergyRig
          originDistance={labOriginDistance}
          phase={energyState?.phase ?? 'idle'}
          heightM={energyState?.height}
          depthM={energyState?.depth}
        />
      )}

      {lesson.pages.map((page, i) => (
        <TextPanel key={i} page={page} index={i} />
      ))}

      <CorridorCharacter distance={distance} onDistanceChange={onDistanceChange} frozen={frozen} playStep={playStep} />
      <CorridorCameraRig
        distanceRef={distanceRef}
        focusPoint={
          labType === 'energy' && labVisible && labOriginDistance != null
            ? pointOnCorridor(labOriginDistance, -1.15).position
            : null
        }
      />
    </>
  )
}
