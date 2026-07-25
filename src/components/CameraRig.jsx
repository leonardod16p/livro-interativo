import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { pointOnTreePath } from '../utils/treePath'
import { pointOnBranchPath } from '../utils/branchPaths'
import { branchById } from '../data/branches'
import { pitWallRadiusAt } from '../utils/pit'
import { useGameStore } from '../state/useGameStore'

const desired = new THREE.Vector3()
const lookAt = new THREE.Vector3()
const outward = new THREE.Vector3()

const WALL_MARGIN = 0.9 // distância mínima que a câmera mantém da parede do buraco
const MIN_OUTWARD = 1.1 // nunca deixa a câmera colar demais na raposa, mesmo espremida

export function CameraRig() {
  const { camera } = useThree()

  useFrame((_, delta) => {
    const store = useGameStore.getState()
    const { cameraDistance, activeTrack } = store

    let position
    if (activeTrack !== 'main') {
      const branch = branchById(activeTrack)
      const u = store.branchProgress[activeTrack] ?? 0
      position = pointOnBranchPath(branch, u, store.branchLateral).position
    } else {
      position = pointOnTreePath(store.pathProgress, store.lateral).position
    }

    outward.set(position[0], 0, position[2]).normalize()

    // Dentro do buraco de terra, a câmera não pode simplesmente se afastar
    // na horizontal — ela bateria (ou ficaria atrás) da parede. Calculamos
    // quanto espaço sobra até a parede nessa altura e limitamos a
    // distância horizontal da câmera a isso.
    let horizontalDistance = cameraDistance
    if (position[1] <= 0.05) {
      const foxRadius = Math.hypot(position[0], position[2])
      const wallRadius = pitWallRadiusAt(position[1])
      const available = wallRadius - foxRadius - WALL_MARGIN
      horizontalDistance = Math.max(MIN_OUTWARD, Math.min(cameraDistance, available))
    }

    // altura da câmera acima da raposa: mais suave que antes, pra ela não
    // ficar pairando de cima sem dar pra ver o personagem quando o zoom
    // está bem próximo
    const heightOffset = 0.5 + horizontalDistance * 0.24

    desired.set(
      position[0] + outward.x * horizontalDistance,
      position[1] + heightOffset,
      position[2] + outward.z * horizontalDistance
    )

    camera.position.lerp(desired, 1 - Math.pow(0.001, delta))

    lookAt.set(position[0], position[1] + 0.35, position[2])
    const currentLook = camera.userData.lookAt || lookAt.clone()
    currentLook.lerp(lookAt, 1 - Math.pow(0.001, delta))
    camera.userData.lookAt = currentLook
    camera.lookAt(currentLook)
  })

  return null
}
