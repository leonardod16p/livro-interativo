// Texto extraído literalmente do capítulo 2 do livro original (cap2.html)
// — intro de Integrais + seção "Uma variável". Primeiro módulo de vários
// planejados pro capítulo (fatiamento 1D é só o aquecimento).
//
// kind: 'reading-lab' = página de leitura com widgets embutidos, SEM
// raposa/corredor — diferente de kind: 'corridor' (cinemática, energia).

export const INTEGRALS_LESSON = {
  id: 'integrais-fatiamento',
  kind: 'reading-lab',
  title: 'Integrais',
  subtitle: 'Fatiamento, volume, integral iterada e coordenadas polares',
  color: '#9b7fd4',

  sections: [
    {
      title: 'Integrais',
      body: 'Temos uma função $f \\colon [a_1, b_1] \\times [a_2, b_2] \\to \\mathbb{R}$, que associa aos pares ordenados $(x_1, x_2)$ o valor $f(x_1, x_2)$. Considere a partição $P = \\{a = A_0 < A_1 < \\dots < A_n = b\\}$. Mais geralmente, temos um bloco $B \\subset \\mathbb{R}^n$, uma função $f \\colon B \\to \\mathbb{R}$, uma partição $P$ de $B$, e $S(P)$ o conjunto dos subblocos de $P$. O domínio da função pode ser subdividido em blocos.',
    },
    {
      title: 'Uma Variável',
      body: 'Voltando ao cálculo de uma variável: temos um objeto geométrico plano cuja largura depende da altura, $L(h)$, e cuja altura varia de 0 até $H$. A área do objeto pode ser calculada pela integral: $$\\int_0^H L(h)\\, dh$$ Mexa no controle abaixo: quanto mais fatias, mais a soma de retângulos se aproxima da área real — o mesmo processo de refinamento que já vimos em Δt → 0 na cinemática, agora em Δh → 0.',
      widget: 'riemann',
    },
    {
      title: 'Área Parcial',
      body: 'Também podemos calcular a área parcial do objeto, dependente de uma altura variável $h$, como: $$S(h) = \\int_0^h L(t)\\, dt$$ Essa é exatamente a segunda aba do widget acima: em vez de fatiar o objeto inteiro, ela acumula a área só até uma altura $h$ que você escolhe — a "área parcial" crescendo conforme $h$ cresce.',
    },
    {
      title: 'Extensão ao Volume',
      body: 'Estendendo ao caso de um sólido geométrico: agora temos uma área que depende da altura, $S(h)$, e a altura varia de 0 a $H$. O volume do sólido será: $$V = \\int_0^H S(h)\\, dh$$ Abaixo, um cone é aproximado por discos empilhados — gire a cena pra ver de qualquer ângulo, e refine o número de fatias pra ver o volume aproximado se aproximar do volume real do cone.',
      widget: 'volume',
    },
    {
      title: 'Integrais Iteradas',
      body: 'Esse processo é chamado de integral iterada. De forma geral, temos: $$\\int_{a_1}^{b_1} \\left( \\int_{a_2}^{b_2} f(x, y)\\, dy \\right) dx$$ Calculamos primeiro a integral de dentro com relação a $y$, e o resultado disso será utilizado na integral de fora com relação a $x$. Do ponto de vista da integral externa, para cada $x$ fixado, temos uma área associada: $$\\text{área}(x) = \\int_{a_2}^{b_2} f(x, y)\\, dy$$ Você pode imaginar um plano paralelo ao eixo $YZ$, que intercepta um valor fixado $x$ e corta o gráfico da função $f(x, y)$, formando uma curva cuja área está sendo integrada. Deslize $x_0$ abaixo pra mover esse plano e ver a área sendo variada — e o gráfico embaixo mostra a integral dupla se acumulando conforme o plano varre o domínio.',
      widget: 'iterated',
    },
    {
      title: 'Coordenadas Polares',
      body: 'Considere o domínio sendo o disco $D = \\{ (x, y) \\in \\mathbb{R}^2 \\mid x^2 + y^2 \\le R^2 \\}$. Vamos usar coordenadas polares: cada ponto $(x, y)$ é dado por: $$x = r \\cos\\theta, \\quad y = r \\sin\\theta$$ com $r \\in [0, R]$ e $\\theta \\in [0, 2\\pi]$. A integral da função no disco pode ser reescrita como: $$\\iint_D f(x, y)\\, dx\\, dy = \\int_0^{2\\pi} \\int_0^R f(r\\cos\\theta, r\\sin\\theta)\\, r\\, dr\\, d\\theta$$ Esse fator $r$ é o fator de esticamento (jacobiano da transformação), que compensa a distorção nas áreas provocada pela mudança de coordenadas.',
    },
    {
      title: 'Motivação do Fator de Esticamento',
      body: 'Considere um pequeno elemento de área em coordenadas polares. No limite em que $\\Delta r \\to 0$, a razão entre os elementos diferenciais tende a: $$\\frac{dx\\, dy}{dr\\, d\\theta} = r$$ Isso motiva o fator $r$ como correção da área ao mudar para coordenadas polares. Compare abaixo: na grade cartesiana, toda célula tem a mesma área. Na grade polar, uma célula de mesmo $\\Delta r$ e $\\Delta\\theta$ fica maior quanto mais longe do centro — mexa em $r$ e $\\Delta r$ pra ver a aproximação $r\\,\\Delta r\\,\\Delta\\theta$ convergir pra área exata do setor conforme $\\Delta r \\to 0$.',
      widget: 'polar',
    },
  ],
}
