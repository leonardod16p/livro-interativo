// Texto extraído literalmente do capítulo 3 do livro original (cap3.html)
// — trecho selecionado: "Energia Mecânica" (definição, resumida) até o
// fim do exemplo "Tijolo e Estaca" e a definição de Trabalho (W = F·h).
// Mesmo grupo de aulas de Mecânica da Cinemática.

export const ENERGY_LESSON = {
  id: 'tijolo-e-estaca',
  title: 'Mecânica — Trabalho e Energia',
  subtitle: 'O exemplo do tijolo e da estaca',
  color: '#4fc3e0',

  pages: [
    {
      title: 'Energia Mecânica',
      body: 'Vamos considerar inicialmente um corpo em queda livre, desprezando a resistência do ar. Em um campo gravitacional uniforme, corpos lançados de uma certa altura chegam ao chão com a mesma velocidade final, independentemente da trajetória. Reescrevendo a equação do movimento, temos: $$\\frac{1}{2}v_1^2 + gz_1 = \\frac{1}{2}v_0^2 + gz_0$$ Chamamos a quantidade $$E = \\frac{1}{2}mv^2 + mgz$$ de energia mecânica, onde o primeiro termo representa a energia cinética e o segundo a energia potencial gravitacional.',
    },
    {
      title: 'Exemplo: Tijolo e Estaca',
      body: 'Suponha um tijolo de massa $m$ caindo de uma altura $h$ sobre uma estaca. Inicialmente: $$E = mgh$$ Ao atingir a estaca, toda a energia potencial é convertida em energia cinética: $$E = \\frac{1}{2}mv^2$$',
    },
    {
      title: 'A Força da Estaca',
      body: 'A estaca exerce uma força de reação sobre o tijolo. Pela terceira lei de Newton, o tijolo também exerce uma força sobre a estaca, produzindo um deslocamento. A segunda lei de Newton aplicada ao tijolo nos dá: $$-F = ma$$ E a equação do movimento: $$v^2 = -2ah$$',
    },
    {
      title: 'Trabalho',
      body: 'Substituindo, temos: $$\\frac{1}{2}mv^2 = Fh$$ Trabalho é definido como a energia transferida por uma força ao longo de um deslocamento: $$W = F \\cdot h$$',
    },
  ],

  // fase obrigatória: aparece depois da página "A Força da Estaca" (índice
  // 2, 0-indexado) — antes de ler a conclusão algébrica (W=Fh), o aluno
  // solta o tijolo e mede a força pra diferentes profundidades de
  // penetração, e descobre a relação na prática antes de ver a fórmula.
  simulation: {
    type: 'energy',
    afterPageIndex: 2,
    mass: 2, // kg
    gravity: 9.8, // m/s²
    heightOptions: [1, 2, 3],
    depthOptions: [
      { depth: 0.02, label: 'solo muito duro (2 cm)' },
      { depth: 0.05, label: 'solo duro (5 cm)' },
      { depth: 0.1, label: 'solo médio (10 cm)' },
      { depth: 0.2, label: 'solo mole (20 cm)' },
    ],
    minTrials: 2,
  },

  challenge: {
    type: 'sequence',
    prompt: 'Coloque estas etapas do exemplo do tijolo e da estaca na ordem certa:',
    items: [
      { id: 'a', label: 'Tijolo cai de uma altura h (energia potencial mgh)' },
      { id: 'b', label: 'No impacto, energia potencial vira cinética (½mv²)' },
      { id: 'c', label: 'Estaca reage com força F, freando o tijolo' },
      { id: 'd', label: 'Trabalho realizado: W = F·h' },
    ],
    correctOrder: ['a', 'b', 'c', 'd'],
    successMessage: 'Isso — e repare que quanto maior a distância de frenagem (h), menor a força F precisa ser pra realizar o mesmo trabalho. É por isso que zonas de amortecimento reduzem o impacto.',
  },
}
