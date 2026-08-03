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
      title: 'Confie no palpite',
      steps: [
        {
          type: 'text',
          title: 'O primeiro chute',
          body: 'Nem tudo precisa de prova imediata. Antes de calcular, treine o palpite: o que "parece" certo? A intuição não substitui a prova, mas ajuda a saber por onde começar a procurar.',
        },
        {
          type: 'quiz',
          prompt: 'Sem calcular — só no chute — o que parece maior?',
          options: ['37% de 240', 'Metade de 100', 'São praticamente iguais', 'Impossível saber sem calcular'],
          correctIndex: 0,
          explanation:
            '37% de 240 é 88,8 — bem maior que metade de 100 (que é 50). O primeiro instinto de "são parecidos" costuma enganar quando os números vêm em formatos diferentes (porcentagem vs. fração).',
        },
        {
          type: 'reflection',
          prompt: 'Teve algum momento nessa pergunta em que seu primeiro instinto mudou? O que fez você duvidar do primeiro palpite?',
          placeholder: 'Escreva livremente aqui...',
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
      title: 'Formas que se movem',
      steps: [
        {
          type: 'text',
          title: 'Da intuição à precisão',
          body: 'Aqui o palpite vira cálculo. Formas, forças e espaço seguem regras exatas — e entender essas regras é o que permite prever como algo vai se comportar antes mesmo de testar.',
        },
        {
          type: 'quiz',
          prompt: 'Um quadrado tem lado igual a 4. Qual é a sua área?',
          options: ['8', '12', '16', '20'],
          correctIndex: 2,
          explanation: 'Área do quadrado é lado × lado: 4 × 4 = 16.',
        },
      ],
    },
  },
  {
    id: 'analysis',
    group: 'tronco',
    t: 0.74,
    title: 'Analogias',
    subtitle: '(conteúdo provisório — ajustar depois)',
    color: '#5ccf9b',
    lesson: {
      title: 'Placeholder — Analogias',
      steps: [
        {
          type: 'text',
          title: 'Um mesmo padrão, roupas diferentes',
          body: '[Conteúdo provisório] Uma analogia funciona quando duas situações diferentes escondem a mesma estrutura por baixo. Este texto é um placeholder simples — substitua pelo conteúdo definitivo da fase de Analogias quando estiver pronto.',
        },
        {
          type: 'quiz',
          prompt: '[Placeholder] Qual par de coisas costuma ser usado como analogia clássica pra explicar fluxo?',
          options: ['Água correndo em um cano e corrente elétrica', 'Cor e cheiro', 'Nome e sobrenome', 'Dia e mês'],
          correctIndex: 0,
          explanation: '[Placeholder] Água em um cano e corrente elétrica compartilham a mesma estrutura matemática de fluxo — troque por um exemplo definitivo quando o conteúdo da fase for escrito.',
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
      title: 'Além da forma',
      steps: [
        {
          type: 'text',
          title: 'Soltando o concreto',
          body: 'No topo, as ideias se soltam dos números e formas específicas. Você começa a enxergar padrões que se repetem em coisas completamente diferentes — é isso que conecta tudo que veio antes.',
        },
        {
          type: 'quiz',
          prompt: 'Qual número continua a sequência: 2, 4, 8, 16, ?',
          options: ['18', '24', '32', '20'],
          correctIndex: 2,
          explanation: 'Cada número é o dobro do anterior: 16 × 2 = 32.',
        },
        {
          type: 'reflection',
          prompt: 'Você percebeu o padrão pela regra (dobrar) ou pelo formato dos números? Existe alguma outra sequência do seu dia a dia que segue uma regra parecida?',
          placeholder: 'Escreva livremente aqui...',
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
