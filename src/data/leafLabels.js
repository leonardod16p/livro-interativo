import treeData from './tree3d.json'
import { PHASES } from './phases'
import { BRANCHES } from './branches'
import { LESSONS, lessonDisplayColor, lessonDisplayTitle } from './lessons'

// Achata todos os passos do tronco central e das ramificações — alinhado com
// TOTAL_STEPS em useGameStore.js.
const FLAT_STEPS = [
  ...PHASES.flatMap((phase) => phase.lesson.steps.map((step) => ({ phase, step }))),
  ...BRANCHES.flatMap((b) =>
    b.subPhases.flatMap((sub) => sub.lesson.steps.map((step) => ({ phase: sub, step })))
  ),
]

// Posições pré-desenhadas na copa (treeData.leafTopics).
const SLOTS = treeData.leafTopics

// Mapeia os primeiros slots às aulas já existentes no catálogo (incluindo o
// laboratório extra), mantendo os demais como espaços reservados para aulas
// futuras conforme o jogador revela a copa.
export const LEAF_LABELS = SLOTS.slice(0, Math.min(SLOTS.length, FLAT_STEPS.length)).map((slot, i) => {
  const entry = LESSONS[i]
  if (entry) {
    const hasContent = !!entry.lesson
    return {
      id: i,
      stepNumber: i + 1,
      label: entry.extra ? `Extra · ${lessonDisplayTitle(entry)}` : lessonDisplayTitle(entry),
      tooltip: hasContent ? `Abrir: ${lessonDisplayTitle(entry)}` : 'Conteúdo em construção',
      color: lessonDisplayColor(entry),
      lessonId: hasContent ? entry.id : null,
      position: slot.position,
    }
  }

  return {
    id: i,
    stepNumber: i + 1,
    label: '(aula a definir)',
    tooltip: 'Em breve: link para uma aula',
    color: '#e8a33d',
    lessonId: null,
    position: slot.position,
  }
})
