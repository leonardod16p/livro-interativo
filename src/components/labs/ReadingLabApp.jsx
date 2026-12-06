import { Suspense, lazy } from 'react'
import { MathText } from '../../utils/MathText'
import { useGameStore } from '../../state/useGameStore'

// Cada widget vira seu próprio chunk — a página só busca o código do
// widget que está de fato naquela aula, na hora que ela é aberta.
const RiemannSlicesWidget = lazy(() =>
  import('./RiemannSlicesWidget').then((m) => ({ default: m.RiemannSlicesWidget }))
)
const VolumeSlicesWidget = lazy(() =>
  import('./VolumeSlicesWidget').then((m) => ({ default: m.VolumeSlicesWidget }))
)
const IteratedIntegralWidget = lazy(() =>
  import('./IteratedIntegralWidget').then((m) => ({ default: m.IteratedIntegralWidget }))
)
const PolarStretchWidget = lazy(() =>
  import('./PolarStretchWidget').then((m) => ({ default: m.PolarStretchWidget }))
)
const OneFormPiercingWidget = lazy(() =>
  import('./mtw/OneFormPiercingWidget').then((m) => ({ default: m.OneFormPiercingWidget }))
)
const WedgeHoneycombWidget = lazy(() =>
  import('./mtw/WedgeHoneycombWidget').then((m) => ({ default: m.WedgeHoneycombWidget }))
)
const ExteriorDerivativeStokesWidget = lazy(() =>
  import('./mtw/ExteriorDerivativeStokesWidget').then((m) => ({ default: m.ExteriorDerivativeStokesWidget }))
)

const WIDGETS = {
  riemann: RiemannSlicesWidget,
  volume: VolumeSlicesWidget,
  iterated: IteratedIntegralWidget,
  polar: PolarStretchWidget,
  'mtw-oneform': OneFormPiercingWidget,
  'mtw-wedge': WedgeHoneycombWidget,
  'mtw-stokes': ExteriorDerivativeStokesWidget,
}

function WidgetLoading() {
  return <div className="widget-loading">Carregando visualização...</div>
}

export function ReadingLabApp({ lesson, onExit }) {
  return (
    <div className="reading-lab-root">
      <div className="reading-lab-topbar">
        <button className="reset-link" onClick={onExit}>
          ← Voltar pra árvore
        </button>
        <div className="reading-lab-heading">
          <div className="reading-lab-title">
            {lesson.title}
            {lesson.badge && <span className="reading-lab-badge">{lesson.badge}</span>}
          </div>
          {lesson.subtitle && <div className="reading-lab-subtitle">{lesson.subtitle}</div>}
        </div>
      </div>

      <div className="reading-lab-scroll">
        {lesson.introBanner && (
          <div className="reading-lab-banner">
            <MathText text={lesson.introBanner} />
          </div>
        )}

        {lesson.sections.map((section, i) => {
          const Widget = section.widget ? WIDGETS[section.widget] : null
          return (
            <section key={i} className="reading-lab-section">
              <h2 className="reading-lab-section-title">{section.title}</h2>
              {section.body && (
                <p className="reading-lab-section-body">
                  <MathText text={section.body} />
                </p>
              )}
              {Widget && (
                <div
                  className="reading-lab-widget-slot"
                  style={section.body ? undefined : { marginTop: 12, borderTop: 'none', paddingTop: 0 }}
                >
                  <Suspense fallback={<WidgetLoading />}>
                    <Widget />
                  </Suspense>
                </div>
              )}
            </section>
          )
        })}

        <div className="reading-lab-end">
          {lesson.endNote !== '' && (
            <p>
              {lesson.endNote ??
                'Fim dos módulos construídos até aqui. Falta o estudo de caso completo (a gaussiana em coordenadas polares, juntando tudo que veio antes) — entra aqui conforme for construído.'}
            </p>
          )}
          <button
            className="btn btn-primary"
            style={{ '--accent': lesson.color }}
            onClick={() => {
              useGameStore.getState().completeLesson(lesson.id)
              onExit()
            }}
          >
            Voltar pra árvore
          </button>
        </div>
      </div>
    </div>
  )
}
