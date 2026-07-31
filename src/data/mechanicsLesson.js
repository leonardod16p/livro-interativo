// Texto extraído literalmente do capítulo 3 do livro original (cap3.html),
// da seção "Referencial e Posição" até o fim de "Aceleração Vetorial" —
// por instrução explícita, esse texto só pode vir dali, sem paráfrase.
//
// Depois da página 3 (Velocidade), a raposa passa obrigatoriamente pelo
// laboratório de medição (ver MeasurementLab.jsx) antes de poder
// continuar — isso corresponde à seção "Referencial e Posição" +
// "Velocidade" na prática, antes de seguir pra Aceleração.

export const MECHANICS_LESSON = {
  id: 'cinematica-referencial',
  title: 'Mecânica — Cinemática',
  subtitle: 'Referencial, posição, velocidade e aceleração',
  color: '#4fc3e0',

  pages: [
    {
      title: 'Referencial e Posição',
      body: 'Começaremos com a Cinemática. A primeira coisa que devemos considerar é a instalação de um referencial. A ideia é que precisamos associar a cada objeto uma posição no espaço. Só conseguimos fazer isso a partir do momento que conseguimos medir a posição com relação a um referencial. No nosso caso, esse referencial será a origem.',
    },
    {
      title: 'Medindo o Tempo',
      body: 'No caso unidimensional, isso se traduz em uma reta orientada com um ponto de origem. No movimento bidimensional ou tridimensional, teremos sistemas de eixos cartesianos. Além disso, precisamos introduzir a noção de tempo. Podemos pensar nela como registros sucessivos da posição: no instante inicial, temos a posição $x_0$; passado $\\Delta t$, nova posição $x_1$; passado $2\\Delta t$, nova posição $x_2$, e assim por diante. Se quisermos imitar uma descrição contínua do movimento, devemos fazer o intervalo de tempo entre registros tender a zero.',
    },
    {
      title: 'Velocidade',
      body: 'Definimos velocidade como a variação da posição no tempo. A velocidade média entre dois instantes $t_1$ e $t_2$ é: $$v_{\\text{média}} = \\frac{\\Delta x}{\\Delta t} = \\frac{x(t_2) - x(t_1)}{t_2 - t_1}$$ À medida que refinamos nossas medidas (diminuindo $\\Delta t$), obtemos a velocidade instantânea como o limite: $$v(t_0) = \\lim_{\\Delta t \\to 0} \\frac{x(t_0 + \\Delta t) - x(t_0)}{\\Delta t} = \\frac{dx}{dt}\\Big|_{t=t_0}$$',
    },
    {
      title: 'Aceleração',
      body: 'A aceleração é a medida da rapidez de variação da velocidade com o tempo. Seguindo a mesma lógica, temos a aceleração instantânea como: $$a(t) = \\lim_{\\Delta t \\to 0} \\frac{v(t + \\Delta t) - v(t)}{\\Delta t} = \\frac{dv}{dt}$$ Como $v(t) = \\frac{dx}{dt}$, temos: $$a(t) = \\frac{d^2x}{dt^2}$$ Ou seja, a aceleração é a segunda derivada da posição com relação ao tempo.',
    },
    {
      title: 'Movimento Bidimensional',
      body: 'Para escrever um movimento bidimensional, precisamos especificar a posição no plano. Podemos descrever a trajetória bidimensional a partir das projeções do ponto $P$ nos eixos $X$ e $Y$. Com isso, conseguimos reduzir o caso bidimensional a dois casos unidimensionais. Porém, esse tipo de descrição depende do sistema de coordenadas. Poderíamos, por exemplo, ter eixos que não fossem ortogonais.',
    },
    {
      title: 'Vetores',
      body: 'Para dar uma descrição que independe da escolha do sistema de coordenadas, introduzimos a noção de vetores. Chamamos a descrição do movimento a partir de vetores de descrição intrínseca do movimento, já que não depende da escolha dos sistemas de coordenadas. Dado um referencial, não basta saber o tamanho do deslocamento em relação à origem — precisamos também saber a direção e o sentido do deslocamento. Geometricamente, representamos esse deslocamento por uma seta (vetor) que nos dá: a direção do deslocamento (linha de ação), o sentido (origem para extremidade), e o tamanho (módulo ou norma do vetor).',
    },
    {
      title: 'Velocidade Vetorial',
      body: 'Por analogia com a definição escalar de velocidade, definimos a velocidade vetorial como: $$\\vec{v}(t) = \\lim_{\\Delta t \\to 0} \\frac{\\vec{r}(t + \\Delta t) - \\vec{r}(t)}{\\Delta t} = \\frac{d\\vec{r}}{dt}$$',
    },
    {
      title: 'Aceleração Vetorial',
      body: 'Analogamente, definimos a aceleração vetorial instantânea como: $$\\vec{a}(t) = \\lim_{\\Delta t \\to 0} \\frac{\\vec{v}(t + \\Delta t) - \\vec{v}(t)}{\\Delta t} = \\frac{d\\vec{v}}{dt}$$ Como $\\vec{v}(t) = \\frac{d\\vec{r}}{dt}$, temos que: $$\\vec{a}(t) = \\frac{d^2 \\vec{r}}{dt^2}$$',
    },
  ],

  // fase obrigatória: aparece logo depois da página "Velocidade" (índice 2,
  // 0-indexado) — a raposa não passa daqui sem completar o laboratório
  simulation: {
    type: 'kinematics',
    afterPageIndex: 2,
    // cinemática de teste usada durante as medições: x(t) = v0*t + 0.5*a*t²
    // -> velocidade média em [0, Δt] = v0 + 0.5*a*Δt, que converge pra v0
    // (a velocidade instantânea em t=0) conforme Δt diminui — é isso que
    // o laboratório deixa o aluno "descobrir" medindo.
    v0: 1.4,
    a: 0.6,
    deltaOptions: [3, 1.5, 0.75, 0.3, 0.1],
    minMeasurements: 3,
  },

  challenge: {
    type: 'sequence',
    prompt: 'Coloque estas etapas na ordem em que aparecem no raciocínio do capítulo, da primeira pra última:',
    items: [
      { id: 'a', label: 'Definir um referencial (origem)' },
      { id: 'b', label: 'Medir posições em instantes sucessivos' },
      { id: 'c', label: 'Calcular a velocidade média: Δx/Δt' },
      { id: 'd', label: 'Fazer Δt → 0 para obter a velocidade instantânea' },
    ],
    correctOrder: ['a', 'b', 'c', 'd'],
    successMessage: 'Exatamente essa é a lógica do capítulo: sem referencial não há posição, sem posições sucessivas não há velocidade média, e só refinando Δt chegamos à velocidade instantânea.',
  },
}
