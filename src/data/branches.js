// As 3 ramificações de tronco secundárias, sem saída por enquanto — a
// raposa entra nelas a partir de um ponto de bifurcação logo depois de
// sair das raízes (cada uma tem seu próprio `forkT` abaixo), sobe até o
// fim (dead end) e por enquanto só pode voltar andando pra trás ou pelo
// botão "voltar pro tronco principal".
//
// `angleOffset` é a direção (em radianos) pra que lado do tronco central
// essa ramificação cresce, relativa ao ponto de bifurcação — cada uma
// pega uma direção diferente pra não se cruzarem.
//
// `t` dentro de cada subPhase é a posição (0 a 1) ao longo da própria
// ramificação (0 = onde ela nasce do tronco central, 1 = a ponta/dead end).

export const BRANCHES = [
  {
    id: 'fundamentos',
    title: 'Fundamentos da Matemática',
    subtitle: 'Um tronco à parte',
    color: '#7fd4b8',
    forkT: 0.27, // logo depois de sair das raízes, antes de qualquer fase do tronco
    angleOffset: 0,
    subPhases: [
      {
        id: 'fundamentos-1',
        t: 0.15,
        title: 'Lógica',
        color: '#7fd4b8',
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
        id: 'fundamentos-2',
        t: 0.32,
        title: 'Sistemas Axiomáticos',
        color: '#7fd4b8',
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
        id: 'fundamentos-3',
        t: 0.5,
        title: 'Teoria dos Tipos',
        color: '#7fd4b8',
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
    ],
  },
  {
    id: 'filosofia',
    title: 'Filosofia da Matemática',
    subtitle: 'Um tronco à parte',
    color: '#d4a45c',
    forkT: 0.44, // logo depois da fase de Ferramentas de Entendimento (0.42)
    angleOffset: 0,
    subPhases: [
      {
        id: 'filosofia-1',
        t: 0.15,
        title: 'Ontologia',
        color: '#d4a45c',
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
        id: 'filosofia-2',
        t: 0.32,
        title: 'Platonismo, Formalismo e Não-Platonismo',
        color: '#d4a45c',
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
        id: 'filosofia-3',
        t: 0.5,
        title: '??? (tema ainda não definido)',
        color: '#d4a45c',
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
    ],
  },
  {
    id: 'terceiro',
    title: '(terceiro tronco — tema a definir)',
    subtitle: 'Um tronco à parte',
    color: '#9b93d9',
    forkT: 0.6, // logo depois da fase de Mundo Real (0.58)
    angleOffset: 0,
    subPhases: [
      {
        id: 'terceiro-1',
        t: 0.15,
        title: '???',
        color: '#9b93d9',
        lesson: {
          title: '[Provisório — tema ainda não definido]',
          steps: [
            {
              type: 'text',
              title: '[Placeholder]',
              body: 'Este tronco ainda não tem tema definido. Substitua este conteúdo assim que decidir do que ele vai tratar.',
            },
          ],
        },
      },
      {
        id: 'terceiro-2',
        t: 0.32,
        title: '???',
        color: '#9b93d9',
        lesson: {
          title: '[Provisório — tema ainda não definido]',
          steps: [
            {
              type: 'text',
              title: '[Placeholder]',
              body: 'Segunda parada provisória deste tronco, ainda sem tema.',
            },
          ],
        },
      },
      {
        id: 'terceiro-3',
        t: 0.5,
        title: 'Onde este tronco chega',
        color: '#9b93d9',
        lesson: {
          title: '[Provisório] O caminho começa a voltar',
          steps: [
            {
              type: 'text',
              title: '[Conteúdo provisório]',
              body: 'Você chegou onde este tronco secundário alcança por enquanto. A escada agora curva e volta subindo até reencontrar o tronco central, um pouco mais acima de onde você entrou — nenhuma fase do tronco principal fica pra trás.',
            },
          ],
        },
      },
    ],
  },
]

export function branchById(id) {
  return BRANCHES.find((b) => b.id === id)
}

export function findSubPhase(branchId, subPhaseId) {
  const branch = branchById(branchId)
  if (!branch) return null
  return branch.subPhases.find((s) => s.id === subPhaseId) || null
}
