// Laboratório Extra independente das notas principais do curso:
// exploração visual inspirada em Misner-Thorne-Wheeler (Gravitation, Cap. 4)
// e Tristan Needham (Visual Differential Geometry and Forms).

export const DIFFERENTIAL_FORMS_EXTRA_LESSON = {
  id: 'extra-formas-mtw',
  kind: 'reading-lab',
  isExtra: true,
  badge: 'EXTRA · MTW & Needham',
  title: 'Geometria das Formas Diferenciais',
  subtitle: 'Lâminas, colmeias e o Teorema de Stokes sem depender de métrica',
  color: '#e8a33d',
  introBanner:
    'Este módulo é um experimento visual extra (independente das aulas principais do curso), inspirado na tradição geométrica de Misner–Thorne–Wheeler (Gravitation) e Tristan Needham (Visual Differential Geometry and Forms).',

  sections: [
    {
      title: '1. O que é uma 1-forma sem precisar de produto escalar?',
      body: 'Na geometria de Misner, Thorne e Wheeler, um vetor é uma seta que aponta um deslocamento ou velocidade, enquanto uma 1-forma $\\omega$ é uma pilha de lâminas orientadas (com lado − e lado +, sem nenhuma seta perpendicular que pressuponha métrica ou ângulo reto). Integrar $\\omega$ ao longo de uma curva $\\gamma$ significa simplesmente contar quantas lâminas a seta $\\dot{\\gamma}$ fura com sinal: $$\\int_\\gamma \\omega = \\int \\omega(\\dot{\\gamma})\\,dt$$ Quando $\\omega = df$ é exata, as lâminas formam superfícies de nível globais. Quando $\\omega$ não é exata, existem apenas pilhas locais congeladas em cada ponto — tente costurá-las e você verá surgir circulação não nula em voltas fechadas.',
      widget: 'mtw-oneform',
    },
    {
      title: '2. O produto exterior α ∧ β como uma colmeia de tubos',
      body: 'Se uma 1-forma é uma família de planos paralelos, o produto exterior $\\eta = \\alpha \\wedge \\beta$ de duas 1-formas é a colmeia (ou caixa de ovos) formada pelo cruzamento das duas pilhas de lâminas. Em vez de medir quantas fatias uma curva fura, uma 2-forma mede quantos tubos orientados atravessam uma superfície $S$, avaliando em um par tangente ordenado $(a, b)$: $$(\\alpha \\wedge \\beta)(a, b) = \\alpha(a)\\,\\beta(b) - \\alpha(b)\\,\\beta(a)$$ Experimente alinhar $\\theta = 0^\\circ$ para ver os tubos colapsarem ($\\alpha \\wedge \\alpha = 0$) ou trocar a ordem $\\alpha \\wedge \\beta \\leftrightarrow \\beta \\wedge \\alpha$ para ver os sinais inverterem mantendo os mesmos tubos no espaço.',
      widget: 'mtw-wedge',
    },
    {
      title: '3. Derivada exterior dω e cancelamento telescópico de Stokes',
      body: 'Subdivida uma superfície orientada $S_h$ em $N \\times N$ células menores e aplique a mesma orientação a todas elas. Em cada aresta interna compartilhada, as duas células vizinhas caminham em sentidos exatamente opostos, anulando-se par a par. O único contorno que sobrevive é a borda externa $\\partial S_h$: $$\\int_{\\partial S_h} \\omega = \\int_{S_h} d\\omega$$ Mesmo deformando a superfície no espaço ($h > 0$) com a borda fixa ponto a ponto — e mesmo usando $\\omega + z\\,dx$, onde a densidade local $(1 - \\partial_v z)$ varia de célula para célula — a soma das micro-circulações continua igual à integral no contorno.',
      widget: 'mtw-stokes',
    },
  ],

  endNote:
    'Fim deste laboratório extra (tradição MTW & Needham). Quando você trouxer as aulas e notas do seu professor, poderemos reutilizar essas mesmas primitivas visuais para ilustrar os capítulos oficiais do curso.',
}
