// Simulações visuais experimentais (extra) sem texto autoral:
// apenas os 3 widgets interativos para serem acoplados posteriormente
// às aulas literais do curso.

export const DIFFERENTIAL_FORMS_EXTRA_LESSON = {
  id: 'extra-formas-mtw',
  kind: 'reading-lab',
  isExtra: true,
  badge: 'EXTRA',
  title: 'Formas Diferenciais',
  color: '#e8a33d',
  endNote: '',

  sections: [
    {
      title: '1-Formas',
      widget: 'mtw-oneform',
    },
    {
      title: 'Produto Exterior (α ∧ β)',
      widget: 'mtw-wedge',
    },
    {
      title: 'Teorema de Stokes (∂S e dω)',
      widget: 'mtw-stokes',
    },
  ],
}
