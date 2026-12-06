import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import treeData from '../data/tree3d.json'
import { PHASES, phaseById } from '../data/phases'
import { BRANCHES, findSubPhase } from '../data/branches'

const SAVE_KEY = 'arvore-do-conhecimento-save-v4'

const TOTAL_PHASES = PHASES.length // 7 (3 raízes + 4 tronco)
const BRANCH_STEP_COUNT = BRANCHES.reduce(
  (acc, b) => acc + b.subPhases.reduce((a2, s) => a2 + s.lesson.steps.length, 0),
  0
)
// total de PASSOS individuais de lição em todo o jogo (tronco central +
// as 3 ramificações) — é essa granularidade que faz a copa crescer aos
// poucos, tarefa por tarefa.
const TOTAL_STEPS = PHASES.reduce((acc, p) => acc + p.lesson.steps.length, 0) + BRANCH_STEP_COUNT

const ALL_LEAF_IDS = treeData.leaves.map((l) => l.id)
const ITEMS_PER_STEP = Math.ceil(ALL_LEAF_IDS.length / TOTAL_STEPS)
const EXTRA_FILL_PER_STEP = 3

const MIN_ZOOM = 1.8
const MAX_ZOOM = 9
const DEFAULT_ZOOM = 4.2
const ZOOM_STEP = 0.7

const INITIAL_BRANCH_PROGRESS = BRANCHES.reduce((acc, b) => {
  acc[b.id] = 0
  return acc
}, {})

function countCompletedMainPhases(completedMissions) {
  return PHASES.filter((p) => completedMissions.includes(p.id)).length
}

// Acha uma "missão" (fase ou sub-fase de ramificação) por id, seja ela do
// tronco central ou de uma das 3 ramificações — usado pelo painel de
// lição, que não precisa saber de qual trilha ela veio.
function findMissionById(id) {
  const mainPhase = phaseById(id)
  if (mainPhase) return mainPhase
  for (const branch of BRANCHES) {
    const sub = branch.subPhases.find((s) => s.id === id)
    if (sub) return sub
  }
  return null
}

// Revela o próximo "lote" de folhas com base em quantos PASSOS de lição já
// foram concluídos — assim a árvore ganha folhas novas a cada tarefa,
// venha ela do tronco central ou de uma ramificação.
function nextLeafChunk(stepsCompleted, alreadyRevealed) {
  const start = (stepsCompleted - 1) * ITEMS_PER_STEP
  const end = start + ITEMS_PER_STEP
  const toReveal = ALL_LEAF_IDS.slice(start, end)

  const revealed = new Set(alreadyRevealed)
  toReveal.forEach((id) => revealed.add(id))

  const remaining = ALL_LEAF_IDS.filter((id) => !revealed.has(id))
  for (let i = remaining.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[remaining[i], remaining[j]] = [remaining[j], remaining[i]]
  }
  remaining.slice(0, EXTRA_FILL_PER_STEP).forEach((id) => revealed.add(id))

  return Array.from(revealed)
}

export const useGameStore = create(
  persist(
    (set, get) => ({
      started: false,

      // qual trilha a raposa está andando agora: 'main' (tronco central)
      // ou o id de uma das 3 ramificações
      activeTrack: 'main',

      // progresso no tronco central (0 = fundo do buraco, 1 = topo)
      pathProgress: 0,
      lateral: 0,

      // progresso dentro de cada ramificação (0 = onde ela nasce do tronco
      // central, 1 = a ponta/fim de linha) — guardado por id, pra não
      // perder o lugar se você entrar e sair de uma ramificação
      branchProgress: { ...INITIAL_BRANCH_PROGRESS },
      branchLateral: 0,

      activeMission: null, // id da fase/sub-fase com o painel de lição aberto
      activeStep: 0, // índice do passo atual dentro da lição
      completedMissions: [], // ids das fases/sub-fases já concluídas
      completedLessons: [], // ids das aulas (corredor/laboratório) já concluídas
      toast: null, // { text, color } — aviso rápido ao entrar numa fase

      stepsCompleted: 0, // contador global de passos de lição já concluídos
      revealedLeafIds: [], // folhas já reveladas na copa (cresce a cada passo)

      cameraDistance: DEFAULT_ZOOM, // controlado pelos botões de zoom, não pela roda do mouse

      start() {
        set({ started: true })
      },

      // usado pelo personagem a cada frame (fora do ciclo de render do React)
      setProgress(t) {
        set({ pathProgress: t })
      },
      setLateral(l) {
        set({ lateral: l })
      },
      setBranchProgress(branchId, u) {
        set((s) => ({ branchProgress: { ...s.branchProgress, [branchId]: u } }))
      },
      setBranchLateral(l) {
        set({ branchLateral: l })
      },

      // entra numa ramificação — a raposa passa a andar por ela em vez do
      // tronco central, começando de onde parou da última vez (ou do
      // começo, se for a primeira visita)
      enterBranch(branchId) {
        set({ activeTrack: branchId, branchLateral: 0 })
      },
      // volta pro tronco central, na posição onde a bifurcação aconteceu
      exitBranch() {
        set({ activeTrack: 'main', lateral: 0 })
      },

      zoomIn() {
        set((s) => ({ cameraDistance: Math.max(MIN_ZOOM, s.cameraDistance - ZOOM_STEP) }))
      },
      zoomOut() {
        set((s) => ({ cameraDistance: Math.min(MAX_ZOOM, s.cameraDistance + ZOOM_STEP) }))
      },

      showToast(text, color) {
        set({ toast: { text, color, key: Date.now() } })
      },
      clearToast() {
        set({ toast: null })
      },

      openMission(id) {
        if (get().completedMissions.includes(id)) return
        set({ activeMission: id, activeStep: 0 })
      },
      closeMission() {
        set({ activeMission: null })
      },

      // marca uma aula (corredor ou laboratório de leitura) como concluída
      // — usado pelo painel de progresso no HUD da árvore
      completeLesson(lessonId) {
        set((s) =>
          s.completedLessons.includes(lessonId)
            ? s
            : { completedLessons: [...s.completedLessons, lessonId] }
        )
      },

      // avança um passo dentro da lição atual — TODA vez que um passo é
      // concluído, a copa ganha um novo lote de folhas. Se era o último
      // passo, conclui a fase/sub-fase.
      advanceStep() {
        const { activeMission, activeStep, completedMissions, revealedLeafIds, stepsCompleted } = get()
        if (!activeMission) return
        const mission = findMissionById(activeMission)
        if (!mission) return
        const isLast = activeStep >= mission.lesson.steps.length - 1

        const nextStepsCompleted = stepsCompleted + 1
        const leaves = nextLeafChunk(nextStepsCompleted, revealedLeafIds)

        if (isLast) {
          const next = completedMissions.includes(activeMission)
            ? completedMissions
            : [...completedMissions, activeMission]

          set({
            completedMissions: next,
            activeMission: null,
            activeStep: 0,
            stepsCompleted: nextStepsCompleted,
            revealedLeafIds: leaves,
          })
        } else {
          set({
            activeStep: activeStep + 1,
            stepsCompleted: nextStepsCompleted,
            revealedLeafIds: leaves,
          })
        }
      },

      // apaga o progresso salvo e volta o personagem pra base da árvore
      resetProgress() {
        set({
          activeTrack: 'main',
          pathProgress: 0,
          lateral: 0,
          branchProgress: { ...INITIAL_BRANCH_PROGRESS },
          branchLateral: 0,
          completedMissions: [],
          completedLessons: [],
          activeMission: null,
          activeStep: 0,
          toast: null,
          stepsCompleted: 0,
          revealedLeafIds: [],
          cameraDistance: DEFAULT_ZOOM,
          _lastOpened: null,
        })
      },

      progressPercent() {
        const { completedMissions } = get()
        return Math.round((countCompletedMainPhases(completedMissions) / TOTAL_PHASES) * 100)
      },
    }),
    {
      name: SAVE_KEY,
      partialize: (state) => ({
        activeTrack: state.activeTrack,
        pathProgress: state.pathProgress,
        lateral: state.lateral,
        branchProgress: state.branchProgress,
        completedMissions: state.completedMissions,
        completedLessons: state.completedLessons,
        stepsCompleted: state.stepsCompleted,
        revealedLeafIds: state.revealedLeafIds,
      }),
    }
  )
)

export { TOTAL_PHASES, TOTAL_STEPS, findMissionById, countCompletedMainPhases }
