// Protótipo de "corredor de aula" — formato novo que vai, aos poucos,
// substituir os quizzes simples de cada fase da árvore. Esta é uma aula
// piloto só pra testar o formato: corredor de madeira com escada, texto
// nas paredes (lido andando OU em modo leitura em tela cheia), e um
// desafio mais elaborado no final (não é múltipla escolha).

export const CORRIDOR_LESSON = {
  title: 'Padrões e Sequências',
  subtitle: 'Corredor de aula — protótipo',
  color: '#e8a33d',

  pages: [
    {
      title: 'O que é uma sequência',
      body: 'Uma sequência é só uma lista de coisas em uma ordem específica. 2, 4, 6, 8 é uma sequência. Segunda, terça, quarta também é. O que importa não é só quais elementos aparecem, mas em que ordem eles aparecem — trocar a ordem pode transformar a sequência em outra completamente diferente.',
    },
    {
      title: 'Padrões escondidos',
      body: 'Muita sequência esconde uma regra por trás. Em 2, 4, 6, 8, a regra é "some 2 a cada passo". Em 1, 2, 4, 8, 16, a regra é "dobre a cada passo". Encontrar a regra é o que transforma uma lista solta de números em algo previsível — algo que você consegue continuar sem que ninguém precise te contar o próximo valor.',
    },
    {
      title: 'Nem toda sequência é óbvia',
      body: 'Algumas regras são simples (some sempre o mesmo número). Outras são mais sutis: 1, 1, 2, 3, 5, 8 — cada número é a soma dos dois anteriores (essa é a sequência de Fibonacci). O padrão só fica visível quando você olha mais de um passo pra trás, não só o passo imediatamente anterior.',
    },
    {
      title: 'Por que isso importa',
      body: 'Sequências e padrões aparecem em quase tudo: juros de um empréstimo, o crescimento de uma população, batidas de um ritmo musical. Aprender a reconhecer o padrão por trás de uma sequência é uma ferramenta que reaparece a vida inteira, bem além da matemática de sala de aula.',
    },
  ],

  challenge: {
    type: 'sequence',
    prompt: 'Esta sequência foi embaralhada. Clique nos números na ordem correta, seguindo a regra "dobre a cada passo":',
    // itens embaralhados (exibidos nessa ordem); o desafio pede pra
    // clicar neles na ordem CERTA, que é a de "correctOrder"
    items: [
      { id: 'a', label: '16' },
      { id: 'b', label: '2' },
      { id: 'c', label: '8' },
      { id: 'd', label: '32' },
      { id: 'e', label: '4' },
    ],
    correctOrder: ['b', 'e', 'c', 'a', 'd'], // 2, 4, 8, 16, 32
    successMessage: 'Isso! A regra era dobrar a cada passo: 2 → 4 → 8 → 16 → 32.',
  },
}
