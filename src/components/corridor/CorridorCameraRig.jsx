import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { pointOnCorridor } from '../../utils/corridorPath'

const desired = new THREE.Vector3()
const lookAt = new THREE.Vector3()

export function CorridorCameraRig({ distanceRef }) {
  const { camera } = useThree()
  const lookRef = useRef(new THREE.Vector3())

  useFrame((_, delta) => {
    const { position } = pointOnCorridor(distanceRef.current, 0)

    desired.set(position[0], position[1] + 1.7, position[2] + 3.6)
    camera.position.lerp(desired, 1 - Math.pow(0.001, delta))

    lookAt.set(position[0], position[1] + 0.6, position[2])
    lookRef.current.lerp(lookAt, 1 - Math.pow(0.001, delta))
    camera.lookAt(lookRef.current)
  })

  return null
}
