import { CORRIDOR_LESSON } from './corridorLesson'
import { MECHANICS_LESSON } from './mechanicsLesson'
import { ENERGY_LESSON } from './energyLesson'
import { INTEGRALS_LESSON } from './integralsLesson'

// Catálogo de aulas. Cada uma tem `requires`: uma lista de ids de fases
// (das mesmas fases/sub-fases da árvore, em data/phases.js e
// data/branches.js) que precisam estar concluídas pra ela desbloquear.
// `requires: []` = sempre disponível.
//
// Por enquanto só a primeira tem conteúdo de verdade (é o protótipo do
// formato) — as outras são só placeholders pra mostrar como a lógica de
// grupos de desbloqueio vai funcionar conforme mais aulas forem escritas.
export const LESSONS = [
  {
    id: 'padroes-sequencias',
    requires: [],
    lesson: CORRIDOR_LESSON,
  },
  {
    id: 'cinematica-referencial',
    requires: [],
    lesson: MECHANICS_LESSON,
  },
  {
    id: 'tijolo-e-estaca',
    requires: [],
    lesson: ENERGY_LESSON,
  },
  {
    id: 'integrais-fatiamento',
    requires: [],
    lesson: INTEGRALS_LESSON,
  },
  {
    id: 'geometria-no-mundo',
    requires: ['oqueeh', 'como', 'porque'], // desbloqueia ao concluir as 3 perguntas das raízes
    title: 'Geometria no Mundo',
    color: '#4fc3e0',
    lesson: null, // ainda sem conteúdo — só o desbloqueio já funciona
  },
  {
    id: 'numeros-primos',
    requires: ['oqueeh', 'como', 'porque'],
    title: 'Números Primos',
    color: '#9b7fd4',
    lesson: null,
  },
  {
    id: 'demonstracoes',
    requires: ['intuition', 'geometry'], // desbloqueia mais pra frente, depois de Ferramentas de Entendimento e Mundo Real
    title: 'Como Provar Algo',
    color: '#d45c9b',
    lesson: null,
  },
]

export function isLessonUnlocked(entry, completedMissions) {
  return entry.requires.every((id) => completedMissions.includes(id))
}

export function lessonDisplayTitle(entry) {
  return entry.lesson?.title ?? entry.title ?? entry.id
}

export function lessonDisplayColor(entry) {
  return entry.lesson?.color ?? entry.color ?? '#e8a33d'
}
