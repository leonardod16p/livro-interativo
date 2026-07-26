import { useState } from 'react'

export function ReadingMode({ lesson, onClose, onFinish }) {
  const [pageIndex, setPageIndex] = useState(0)
  const isLast = pageIndex === lesson.pages.length - 1
  const page = lesson.pages[pageIndex]

  return (
    <div className="reading-mode">
      <div className="reading-card">
        <button className="reading-close" onClick={onClose} aria-label="Fechar modo leitura">
          ✕
        </button>

        <div className="reading-eyebrow">{lesson.title}</div>
        <h2 className="reading-title">{page.title}</h2>
        <p className="reading-body">{page.body}</p>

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
            <button
              className="btn btn-primary"
              style={{ '--accent': lesson.color }}
              onClick={() => setPageIndex((p) => Math.min(lesson.pages.length - 1, p + 1))}
            >
              Próxima →
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
