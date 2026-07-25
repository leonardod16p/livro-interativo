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
        title: 'O que sustenta tudo',
        color: '#7fd4b8',
        lesson: {
          title: '[Provisório] Os alicerces',
          steps: [
            {
              type: 'text',
              title: '[Conteúdo provisório]',
              body: 'Este é um texto placeholder para a primeira parada de "Fundamentos da Matemática". Substitua por conteúdo definitivo quando o tema estiver mais fechado — a ideia geral é falar sobre os axiomas e definições que sustentam o resto da matemática.',
            },
            {
              type: 'quiz',
              prompt: '[Placeholder] Um axioma é...',
              options: [
                'Uma afirmação aceita sem prova, como ponto de partida',
                'Um teorema muito difícil de provar',
                'Um erro comum que os matemáticos cometem',
                'Um tipo de gráfico',
              ],
              correctIndex: 0,
              explanation: '[Placeholder] Axiomas são o ponto de partida — afirmações aceitas sem demonstração, sobre as quais tudo o mais é construído. Ajuste este texto quando o conteúdo definitivo estiver pronto.',
            },
          ],
        },
      },
      {
        id: 'fundamentos-2',
        t: 0.32,
        title: 'Construindo em cima',
        color: '#7fd4b8',
        lesson: {
          title: '[Provisório] Definições e teoremas',
          steps: [
            {
              type: 'text',
              title: '[Conteúdo provisório]',
              body: 'Placeholder: a partir dos axiomas, definições precisas permitem construir teoremas — e cada teorema novo vira ferramenta para o próximo.',
            },
            {
              type: 'reflection',
              prompt: '[Placeholder] Você consegue pensar em algo que você "sabe fazer" mas nunca parou pra examinar os alicerces por trás?',
              placeholder: 'Escreva livremente aqui...',
            },
          ],
        },
      },
      {
        id: 'fundamentos-3',
        t: 0.5,
        title: 'Onde este tronco chega',
        color: '#7fd4b8',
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
  {
    id: 'filosofia',
    title: 'Filosofia da Matemática',
    subtitle: 'Um tronco à parte',
    color: '#d4a45c',
    forkT: 0.44, // logo depois da fase de Intuição (0.42)
    angleOffset: 0,
    subPhases: [
      {
        id: 'filosofia-1',
        t: 0.15,
        title: 'Números existem?',
        color: '#d4a45c',
        lesson: {
          title: '[Provisório] A pergunta por trás da pergunta',
          steps: [
            {
              type: 'text',
              title: '[Conteúdo provisório]',
              body: 'Placeholder: a matemática é descoberta ou inventada? Esse tronco é sobre as perguntas que ficam por trás dos números e das provas — não sobre calcular, mas sobre o que significa calcular.',
            },
            {
              type: 'quiz',
              prompt: '[Placeholder] Qual dessas é uma pergunta filosófica sobre matemática (e não uma pergunta matemática comum)?',
              options: [
                'Quanto é 7 × 8?',
                'Os números existem independente de nós, ou são uma invenção humana?',
                'Como resolver uma equação de segundo grau?',
                'Qual a área de um círculo de raio 3?',
              ],
              correctIndex: 1,
              explanation: '[Placeholder] Perguntas sobre a NATUREZA da matemática (existe, é inventada, é universal?) são filosóficas — diferentes de perguntas de cálculo.',
            },
          ],
        },
      },
      {
        id: 'filosofia-2',
        t: 0.32,
        title: 'Prova e verdade',
        color: '#d4a45c',
        lesson: {
          title: '[Provisório] O que conta como prova',
          steps: [
            {
              type: 'text',
              title: '[Conteúdo provisório]',
              body: 'Placeholder: nem toda verdade matemática tem uma prova conhecida — e isso incomodou muita gente boa.',
            },
            {
              type: 'reflection',
              prompt: '[Placeholder] Você confiaria numa afirmação matemática que "parece certa" mas ninguém provou ainda?',
              placeholder: 'Escreva livremente aqui...',
            },
          ],
        },
      },
      {
        id: 'filosofia-3',
        t: 0.5,
        title: 'Onde este tronco chega',
        color: '#d4a45c',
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
  {
    id: 'terceiro',
    title: '(terceiro tronco — tema a definir)',
    subtitle: 'Um tronco à parte',
    color: '#9b93d9',
    forkT: 0.6, // logo depois da fase de Geometria/Física (0.58)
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
