import { useGameStore } from '../../state/useGameStore'
import { LESSONS, isLessonUnlocked, lessonDisplayTitle, lessonDisplayColor } from '../../data/lessons'
import { findMissionById } from '../../state/useGameStore'

function requirementLabel(id) {
  const mission = findMissionById(id)
  return mission?.title ?? id
}

export function LessonSelect({ onSelect, onBack }) {
  const completedMissions = useGameStore((s) => s.completedMissions)

  return (
    <div className="lesson-select">
      <div className="lesson-select-card">
        <button className="reading-close" onClick={onBack} aria-label="Voltar">
          ✕
        </button>

        <div className="reading-eyebrow">Aulas</div>
        <h2 className="reading-title">Escolha uma aula</h2>
        <p style={{ color: 'var(--parchment-dim)', fontSize: '0.85rem', marginBottom: 26 }}>
          Cada aula é um corredor próprio — suba a escada lendo as placas, ou use o modo
          leitura. Algumas só desbloqueiam depois de concluir certas fases na árvore.
        </p>

        <div className="lesson-grid">
          {LESSONS.map((entry) => {
            const unlocked = isLessonUnlocked(entry, completedMissions)
            const hasContent = !!entry.lesson
            const color = lessonDisplayColor(entry)
            const clickable = unlocked && hasContent

            return (
              <button
                key={entry.id}
                className={`lesson-card ${clickable ? '' : 'lesson-card-disabled'}`}
                style={{ '--accent': color }}
                onClick={() => clickable && onSelect(entry.lesson)}
                disabled={!clickable}
              >
                <div className="lesson-card-title">{lessonDisplayTitle(entry)}</div>

                {!unlocked && (
                  <div className="lesson-card-lock">
                    🔒 Requer: {entry.requires.map(requirementLabel).join(', ')}
                  </div>
                )}

                {unlocked && !hasContent && (
                  <div className="lesson-card-lock">✓ Desbloqueada — conteúdo em breve</div>
                )}

                {clickable && <div className="lesson-card-cta">Entrar →</div>}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
