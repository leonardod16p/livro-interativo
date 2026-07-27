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

const WALL_MARGIN = 0.6 // distância mínima que a câmera mantém da parede do buraco
const UNDERGROUND_FOLLOW_MAX = 3.6 // dentro do buraco, não deixa a câmera se afastar demais por trás (evita bater na curva da espiral)

export function CameraRig() {
  const { camera } = useThree()

  useFrame((_, delta) => {
    const store = useGameStore.getState()
    const { cameraDistance, activeTrack } = store

    let position
    let dir = null
    if (activeTrack !== 'main') {
      const branch = branchById(activeTrack)
      const u = store.branchProgress[activeTrack] ?? 0
      position = pointOnBranchPath(branch, u, store.branchLateral).position
    } else {
      const result = pointOnTreePath(store.pathProgress, store.lateral)
      position = result.position
      dir = result.dir // [dx, dz] — direção pra onde a raposa está de fato andando
    }

    const underground = position[1] <= 0.05 && dir

    if (underground) {
      // Dentro do buraco: segue a raposa por trás, na direção de onde ela
      // veio — é sempre espaço aberto (ela já andou por ali), então nunca
      // empurra a câmera pra dentro da parede de terra.
      const followDist = Math.min(cameraDistance, UNDERGROUND_FOLLOW_MAX)
      const backX = -dir[0]
      const backZ = -dir[1]

      desired.set(
        position[0] + backX * followDist,
        position[1] + 1.0 + followDist * 0.14,
        position[2] + backZ * followDist
      )

      // salva-guarda extra: se ainda assim ficar perto demais da parede
      // (curvas mais fechadas da espiral), empurra a câmera de volta pra
      // dentro
      const wallR = pitWallRadiusAt(desired.y)
      const camRadius = Math.hypot(desired.x, desired.z)
      if (camRadius > wallR - WALL_MARGIN) {
        const scale = (wallR - WALL_MARGIN) / camRadius
        desired.x *= scale
        desired.z *= scale
      }
    } else {
      outward.set(position[0], 0, position[2]).normalize()
      const heightOffset = 0.9 + cameraDistance * 0.28

      desired.set(
        position[0] + outward.x * cameraDistance,
        position[1] + heightOffset,
        position[2] + outward.z * cameraDistance
      )
    }

    camera.position.lerp(desired, 1 - Math.pow(0.001, delta))

    lookAt.set(position[0], position[1] + 0.4, position[2])
    const currentLook = camera.userData.lookAt || lookAt.clone()
    currentLook.lerp(lookAt, 1 - Math.pow(0.001, delta))
    camera.userData.lookAt = currentLook
    camera.lookAt(currentLook)
  })

  return null
}
