import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { pointOnTreePath, TREE_PATH } from '../utils/treePath'

// densidade de "tábuas" ao longo da trilha — bem mais que o número de
// voltas pra ficar contínua e parecer uma escada/passarela de verdade.
//
// Genérico: por padrão desenha a trilha do tronco central, mas aceita uma
// função de caminho diferente (`pathFn`) pra ser reaproveitado nas
// ramificações também.
export function Walkway({ pathFn = pointOnTreePath, segments = 340, pathWidth = TREE_PATH.pathWidth, color = '#7a5a3a' }) {
  const meshRef = useRef()
  const dummy = useMemo(() => new THREE.Object3D(), [])

  useLayoutEffect(() => {
    if (!meshRef.current) return
    for (let i = 0; i < segments; i++) {
      const t = i / (segments - 1)
      const { position, yaw } = pathFn(t, 0)
      dummy.position.set(position[0], position[1] - 0.07, position[2])
      dummy.rotation.set(0, yaw, 0)
      dummy.updateMatrix()
      meshRef.current.setMatrixAt(i, dummy.matrix)
    }
    meshRef.current.instanceMatrix.needsUpdate = true
  }, [dummy, pathFn, segments])

  return (
    <instancedMesh ref={meshRef} args={[null, null, segments]} castShadow receiveShadow>
      <boxGeometry args={[pathWidth + 0.35, 0.09, 0.4]} />
      <meshStandardMaterial color={color} roughness={0.9} />
    </instancedMesh>
  )
}
