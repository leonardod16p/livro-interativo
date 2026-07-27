import { useState } from 'react'
import { MathText } from '../../utils/MathText'

export function ReadingMode({ lesson, initialPage = 0, gateIndex = -1, labDone = true, onReachGate, onClose, onFinish }) {
  const [pageIndex, setPageIndex] = useState(initialPage)
  const isLast = pageIndex === lesson.pages.length - 1
  const isGate = pageIndex === gateIndex && !labDone
  const page = lesson.pages[pageIndex]

  const handleNext = () => {
    if (isGate) {
      onReachGate?.()
      return
    }
    setPageIndex((p) => Math.min(lesson.pages.length - 1, p + 1))
  }

  return (
    <div className="reading-mode">
      <div className="reading-card">
        <button className="reading-close" onClick={onClose} aria-label="Fechar modo leitura">
          ✕
        </button>

        <div className="reading-eyebrow">{lesson.title}</div>
        <h2 className="reading-title">{page.title}</h2>
        <p className="reading-body">
          <MathText text={page.body} />
        </p>

        {isGate && (
          <p className="reading-gate-hint">
            ⚠ Antes de continuar, você precisa passar pela fase de laboratório (medição) — ela abre
            ao clicar em "Continuar".
          </p>
        )}

        <div className="reading-footer">
          <button
            className="btn btn-ghost"
            onClick={() => setPageIndex((p) => Math.max(0, p - 1))}
            disabled={pageIndex === 0}
          >
            ← Anterior
          </button>

          <div className="reading-progress">
            {pageIndex + 1} / {lesson.pages.length}
          </div>

          {isLast ? (
            <button className="btn btn-primary" style={{ '--accent': lesson.color }} onClick={onFinish}>
              Ir para o desafio →
            </button>
          ) : (
            <button className="btn btn-primary" style={{ '--accent': lesson.color }} onClick={handleNext}>
              {isGate ? 'Continuar →' : 'Próxima →'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
