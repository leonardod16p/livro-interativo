import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF, useAnimations } from '@react-three/drei'
import { useKeyboard } from '../hooks/useKeyboard'
import { pointOnTreePath, clampLateral } from '../utils/treePath'
import { pointOnBranchPath, clampBranchLateral, REJOIN_OFFSET } from '../utils/branchPaths'
import { useGameStore } from '../state/useGameStore'
import { PHASES } from '../data/phases'
import { BRANCHES, branchById } from '../data/branches'

const CLIMB_SPEED = 0.045 // progresso (0..1) por segundo, subindo/descendo
const BRANCH_CLIMB_SPEED = 0.09 // ramificações são mais curtas, anda um pouco mais rápido nelas
const LATERAL_SPEED = 0.6 // unidades por segundo, andando de lado agarrado à casca
const STEP_INTERVAL = 0.32 // segundos entre sons de passo, enquanto anda

const MODEL_URL = `${import.meta.env.BASE_URL}models/fox.glb`

// Árvore real é bem menor/mais fina que o mundo abstrato do projeto base
// (tronco com raio ~0.5-0.9 contra 2.2 antes) — a raposa precisa encolher
// na mesma proporção pra não parecer gigante colada no tronco.
const MODEL_SCALE = 0.006

const MODEL_FACING_OFFSET = 0

export function Character({ playChime, playStep }) {
  const groupRef = useRef()
  const modelRef = useRef()
  const keys = useKeyboard()
  const currentYaw = useRef(0)
  const currentAction = useRef('Survey')
  const stepTimer = useRef(0)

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

  useFrame((state, delta) => {
    const store = useGameStore.getState()
    if (!store.started) return

    const missionOpen = !!store.activeMission
    const onBranch = store.activeTrack !== 'main'
    let moving = false
    let movingBackward = false
    let position
    let yaw

    if (onBranch) {
      // ---------- andando numa ramificação de tronco secundária ----------
      const branch = branchById(store.activeTrack)
      let u = store.branchProgress[store.activeTrack] ?? 0
      let lateral = store.branchLateral

      if (!missionOpen) {
        const { forward, backward, left, right } = keys.current

        if (forward) {
          u = Math.min(1, u + BRANCH_CLIMB_SPEED * delta)
          moving = true
          if (u >= 1) {
            // completou a volta -> reencontra o tronco central um pouco
            // acima de onde entrou (nunca pula nenhuma fase do tronco)
            store.setProgress(Math.min(1, branch.forkT + REJOIN_OFFSET))
            store.exitBranch()
            u = 1
          }
        } else if (backward) {
          u = u - BRANCH_CLIMB_SPEED * delta
          moving = true
          movingBackward = true
          if (u < 0) {
            // saiu andando de trás pra fora da ramificação -> volta pro tronco central
            store.exitBranch()
            u = 0
          }
        }
        if (left) {
          lateral = clampBranchLateral(lateral - LATERAL_SPEED * delta)
          moving = true
        } else if (right) {
          lateral = clampBranchLateral(lateral + LATERAL_SPEED * delta)
          moving = true
        }

        if (store.activeTrack !== 'main') {
          store.setBranchProgress(store.activeTrack, u)
          store.setBranchLateral(lateral)

          for (const sub of branch.subPhases) {
            const justEntered =
              forward && u >= sub.t && !store.completedMissions.includes(sub.id)
            if (justEntered && store.activeMission !== sub.id) {
              const alreadyOpenedOnce = store._lastOpened === sub.id
              if (!alreadyOpenedOnce) {
                store.openMission(sub.id)
                store.showToast(sub.title, sub.color)
                useGameStore.setState({ _lastOpened: sub.id })
                playChime?.(260 + branch.subPhases.indexOf(sub) * 40)
              }
            }
          }
        }
      }

      if (store.activeTrack !== 'main') {
        const result = pointOnBranchPath(branch, u, lateral)
        position = result.position
        yaw = result.yaw
      } else {
        // acabou de sair da ramificação neste mesmo frame — usa o tronco central
        const result = pointOnTreePath(store.pathProgress, store.lateral)
        position = result.position
        yaw = result.yaw
      }
    } else {
      // ---------- andando no tronco central ----------
      let { pathProgress: t, lateral } = store

      if (!missionOpen) {
        const { forward, backward, left, right } = keys.current

        if (forward) {
          t = Math.min(1, t + CLIMB_SPEED * delta)
          moving = true
        } else if (backward) {
          t = Math.max(0, t - CLIMB_SPEED * delta)
          moving = true
          movingBackward = true
        }
        if (left) {
          lateral = clampLateral(lateral - LATERAL_SPEED * delta)
          moving = true
        } else if (right) {
          lateral = clampLateral(lateral + LATERAL_SPEED * delta)
          moving = true
        }

        store.setProgress(t)
        store.setLateral(lateral)

        // checa se cruzou o limiar de alguma fase, subindo
        for (const phase of PHASES) {
          const justEntered =
            forward && t >= phase.t && !store.completedMissions.includes(phase.id)
          if (justEntered && store.activeMission !== phase.id) {
            const alreadyOpenedOnce = store._lastOpened === phase.id
            if (!alreadyOpenedOnce) {
              store.openMission(phase.id)
              store.showToast(phase.title, phase.color)
              useGameStore.setState({ _lastOpened: phase.id })
              playChime?.(220 + PHASES.indexOf(phase) * 40)
            }
          }
        }
      }

      const result = pointOnTreePath(t, lateral)
      position = result.position
      yaw = result.yaw
    }

    playAction(moving ? 'Walk' : 'Survey')

    if (moving) {
      stepTimer.current += delta
      if (stepTimer.current >= STEP_INTERVAL) {
        stepTimer.current = 0
        playStep?.()
      }
    } else {
      stepTimer.current = STEP_INTERVAL // primeiro passo toca logo ao começar a andar de novo
    }

    // a raposa sempre encara a direção em que está de fato andando — pra
    // frente quando sobe, e vira pra encarar pra baixo quando anda de ré
    // (em vez de ficar sempre olhando "pra cima" e andar de costas ladeira
    // abaixo)
    const facingYaw = movingBackward ? yaw + Math.PI : yaw

    let diff = facingYaw - currentYaw.current
    diff = Math.atan2(Math.sin(diff), Math.cos(diff))
    currentYaw.current += diff * Math.min(1, delta * 8)

    if (groupRef.current && position) {
      groupRef.current.position.set(position[0], position[1], position[2])
      groupRef.current.rotation.y = currentYaw.current
    }
  })

  return (
    <group ref={groupRef}>
      <group ref={modelRef} scale={MODEL_SCALE} rotation={[0, MODEL_FACING_OFFSET, 0]}>
        <primitive object={scene} />
      </group>
      <pointLight position={[0, 0.5, 0.1]} color="#e8a33d" intensity={1} distance={3} />
    </group>
  )
}

useGLTF.preload(MODEL_URL)
