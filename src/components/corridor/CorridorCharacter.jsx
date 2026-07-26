import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF, useAnimations } from '@react-three/drei'
import { useKeyboard } from '../../hooks/useKeyboard'
import { pointOnCorridor } from '../../utils/corridorPath'

const MODEL_URL = `${import.meta.env.BASE_URL}models/fox.glb`
const MODEL_SCALE = 0.008
const MODEL_FACING_OFFSET = 0

const SPEED = 2.4 // unidades por segundo
const LATERAL_SPEED = 1.6
const LATERAL_LIMIT = 1.1
const STEP_INTERVAL = 0.32

export function CorridorCharacter({ distance, onDistanceChange, frozen, playStep }) {
  const groupRef = useRef()
  const modelRef = useRef()
  const keys = useKeyboard()
  const currentAction = useRef('Survey')
  const lateralRef = useRef(0)
  const stepTimer = useRef(0)
  const currentYaw = useRef(Math.PI)

  const { scene, animations } = useGLTF(MODEL_URL)
  const { actions } = useAnimations(animations, modelRef)

  useEffect(() => {
    actions?.Survey?.reset().fadeIn(0.3).play()
  }, [actions])

  useEffect(() => {
    scene.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true
        child.receiveShadow = true
      }
    })
  }, [scene])

  const playAction = (name) => {
    if (currentAction.current === name || !actions?.[name]) return
    actions[currentAction.current]?.fadeOut(0.25)
    actions[name].reset().fadeIn(0.25).play()
    currentAction.current = name
  }

  useFrame((_, delta) => {
    let d = distance
    let lateral = lateralRef.current
    let moving = false
    let movingBackward = false

    if (!frozen) {
      const { forward, backward, left, right } = keys.current
      if (forward) {
        d += SPEED * delta
        moving = true
      } else if (backward) {
        d = Math.max(0, d - SPEED * delta)
        moving = true
        movingBackward = true
      }
      if (left) {
        lateral = Math.max(-LATERAL_LIMIT, lateral - LATERAL_SPEED * delta)
        moving = true
      } else if (right) {
        lateral = Math.min(LATERAL_LIMIT, lateral + LATERAL_SPEED * delta)
        moving = true
      }
    }

    lateralRef.current = lateral
    playAction(moving ? 'Walk' : 'Survey')

    if (moving) {
      stepTimer.current += delta
      if (stepTimer.current >= STEP_INTERVAL) {
        stepTimer.current = 0
        playStep?.()
      }
    } else {
      stepTimer.current = STEP_INTERVAL
    }

    if (d !== distance) onDistanceChange(d)

    const { position, yaw } = pointOnCorridor(d, lateral)
    const facingYaw = movingBackward ? yaw + Math.PI : yaw

    let diff = facingYaw - currentYaw.current
    diff = Math.atan2(Math.sin(diff), Math.cos(diff))
    currentYaw.current += diff * Math.min(1, delta * 8)

    if (groupRef.current) {
      groupRef.current.position.set(position[0], position[1], position[2])
      groupRef.current.rotation.y = currentYaw.current
    }
  })

  return (
    <group ref={groupRef}>
      <group ref={modelRef} scale={MODEL_SCALE} rotation={[0, MODEL_FACING_OFFSET, 0]}>
        <primitive object={scene} />
      </group>
      <pointLight position={[0, 0.6, 0.1]} color="#e8a33d" intensity={1} distance={3} />
    </group>
  )
}

useGLTF.preload(MODEL_URL)
