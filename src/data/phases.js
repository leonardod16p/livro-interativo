// As 7 fases da trilha, na ordem em que a raposa as encontra subindo o
// tronco. As 3 primeiras ficam perto da base (raízes) e são as perguntas
// fundamentais; as 4 seguintes ficam mais acima, no tronco, e são os
// blocos de abstração — na MESMA ordem obrigatória do projeto de
// raízes/tronco original (ferramentas de entendimento -> mundo real -> analogias -> abstração).
//
// `t` é a posição (0 a 1) ao longo da trilha real (ver utils/treePath.js).
// `group` é só pra UI ('raiz' | 'tronco').
//
// Tipos de passo suportados (mesmo contrato do projeto base, veja
// src/components/lesson/): 'text', 'quiz', 'reflection'.

export const PHASES = [
  // ---------- RAÍZES: as 3 perguntas fundamentais ----------
  {
    id: 'oqueeh',
    group: 'raiz',
    t: 0.04,
    title: 'O que é?',
    subtitle: 'Nomear a coisa',
    color: '#e8a33d',
    lesson: {
      title: '(conteúdo a definir)',
      steps: [
        {
          type: 'quiz',
          prompt: '(pergunta a definir)',
          options: ['(opção 1)', '(opção 2)', '(opção 3)', '(opção 4)'],
          correctIndex: 0,
          explanation: '(explicação a definir)',
        },
      ],
    },
  },
  {
    id: 'como',
    group: 'raiz',
    t: 0.12,
    title: 'Como?',
    subtitle: 'O caminho até lá',
    color: '#d98a3d',
    lesson: {
      title: '(conteúdo a definir)',
      steps: [
        {
          type: 'quiz',
          prompt: '(pergunta a definir)',
          options: ['(opção 1)', '(opção 2)', '(opção 3)', '(opção 4)'],
          correctIndex: 0,
          explanation: '(explicação a definir)',
        },
      ],
    },
  },
  {
    id: 'porque',
    group: 'raiz',
    t: 0.19,
    title: 'Por quê?',
    subtitle: 'A razão por trás',
    color: '#c97a3d',
    lesson: {
      title: '(conteúdo a definir)',
      steps: [
        {
          type: 'quiz',
          prompt: '(pergunta a definir)',
          options: ['(opção 1)', '(opção 2)', '(opção 3)', '(opção 4)'],
          correctIndex: 0,
          explanation: '(explicação a definir)',
        },
      ],
    },
  },

  // ---------- TRONCO: os 4 blocos de abstração, em ordem obrigatória ----------
  {
    id: 'intuition',
    group: 'tronco',
    t: 0.42,
    title: 'Ferramentas de Entendimento',
    subtitle: 'Sentir antes de provar',
    color: '#9b7fd4',
    lesson: {
      title: '(conteúdo a definir)',
      steps: [
        {
          type: 'quiz',
          prompt: '(pergunta a definir)',
          options: ['(opção 1)', '(opção 2)', '(opção 3)', '(opção 4)'],
          correctIndex: 0,
          explanation: '(explicação a definir)',
        },
      ],
    },
  },
  {
    id: 'geometry',
    group: 'tronco',
    t: 0.58,
    title: 'Mundo Real',
    subtitle: 'A forma das coisas',
    color: '#4fc3e0',
    lesson: {
      title: '(conteúdo a definir)',
      steps: [
        {
          type: 'quiz',
          prompt: '(pergunta a definir)',
          options: ['(opção 1)', '(opção 2)', '(opção 3)', '(opção 4)'],
          correctIndex: 0,
          explanation: '(explicação a definir)',
        },
      ],
    },
  },
  {
    id: 'analysis',
    group: 'tronco',
    t: 0.74,
    title: 'Analogias',
    subtitle: '(conteúdo a definir)',
    color: '#5ccf9b',
    lesson: {
      title: '(conteúdo a definir)',
      steps: [
        {
          type: 'quiz',
          prompt: '(pergunta a definir)',
          options: ['(opção 1)', '(opção 2)', '(opção 3)', '(opção 4)'],
          correctIndex: 0,
          explanation: '(explicação a definir)',
        },
      ],
    },
  },
  {
    id: 'topology',
    group: 'tronco',
    t: 0.90,
    title: 'Abstração',
    subtitle: 'O topo da árvore',
    color: '#d45c9b',
    lesson: {
      title: '(conteúdo a definir)',
      steps: [
        {
          type: 'quiz',
          prompt: '(pergunta a definir)',
          options: ['(opção 1)', '(opção 2)', '(opção 3)', '(opção 4)'],
          correctIndex: 0,
          explanation: '(explicação a definir)',
        },
      ],
    },
  },
]

export function phaseById(id) {
  return PHASES.find((p) => p.id === id)
}

export const ROOT_PHASES = PHASES.filter((p) => p.group === 'raiz')
export const TRUNK_PHASES = PHASES.filter((p) => p.group === 'tronco')
