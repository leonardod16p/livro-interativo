import treeData from './tree3d.json'
import { PHASES } from './phases'

// Achata todos os passos de todas as fases, na MESMA ordem em que
// useGameStore incrementa stepsCompleted — assim o rótulo #i sempre
// corresponde exatamente ao passo #i concluído pelo jogador.
const FLAT_STEPS = PHASES.flatMap((phase) =>
  phase.lesson.steps.map((step) => ({ phase, step }))
)

// O projeto de raízes/tronco original tinha 20 posições de rótulo
// pré-desenhadas e bem distribuídas pela copa (treeData.leafTopics) —
// reaproveitamos essas posições (curadas à mão).
const SLOTS = treeData.leafTopics

// TODO: cada rótulo vai virar um link pra uma aula do catálogo
// (src/data/lessons.js) — ainda não decidido qual aula vai em qual
// posição. Por enquanto é só um placeholder genérico, mantendo o mesmo
// mecanismo de revelação (uma posição a cada passo de lição concluído).
// Quando as aulas forem definidas, troque `lessonId: null` pelo id real
// (ver LESSONS em src/data/lessons.js) em cada entrada abaixo.
export const LEAF_LABELS = FLAT_STEPS.slice(0, SLOTS.length).map((_, i) => ({
  id: i,
  stepNumber: i + 1, // 1-indexado, bate com stepsCompleted da store
  label: '(aula a definir)',
  tooltip: 'Em breve: link para uma aula',
  color: '#e8a33d',
  lessonId: null,
  position: SLOTS[i].position,
}))
