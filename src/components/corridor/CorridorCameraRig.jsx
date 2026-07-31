import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { pointOnCorridor } from '../../utils/corridorPath'

const desired = new THREE.Vector3()
const lookAt = new THREE.Vector3()

// `focusPoint`, quando presente, faz a câmera enquadrar esse ponto (o
// experimento do laboratório) em vez de seguir a raposa — usado durante o
// laboratório de energia, onde o tijolo/estaca ficam do lado do caminho.
export function CorridorCameraRig({ distanceRef, focusPoint }) {
  const { camera } = useThree()
  const lookRef = useRef(new THREE.Vector3())

  useFrame((_, delta) => {
    if (focusPoint) {
      desired.set(focusPoint[0] + 1.6, focusPoint[1] + 1.3, focusPoint[2] + 2.2)
      camera.position.lerp(desired, 1 - Math.pow(0.001, delta))

      lookAt.set(focusPoint[0], focusPoint[1] + 0.3, focusPoint[2])
      lookRef.current.lerp(lookAt, 1 - Math.pow(0.001, delta))
      camera.lookAt(lookRef.current)
      return
    }

    const { position } = pointOnCorridor(distanceRef.current, 0)

    desired.set(position[0], position[1] + 1.7, position[2] + 3.6)
    camera.position.lerp(desired, 1 - Math.pow(0.001, delta))

    lookAt.set(position[0], position[1] + 0.6, position[2])
    lookRef.current.lerp(lookAt, 1 - Math.pow(0.001, delta))
    camera.lookAt(lookRef.current)
  })

  return null
}
