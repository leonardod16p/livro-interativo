import { useGameStore } from '../../state/useGameStore'
import { LESSONS, isLessonUnlocked, lessonDisplayTitle, lessonDisplayColor } from '../../data/lessons'
import { findMissionById } from '../../state/useGameStore'

function requirementLabel(id) {
  const mission = findMissionById(id)
  return mission?.title ?? id
}

function LessonCard({ entry, completedMissions, onSelect }) {
  const unlocked = isLessonUnlocked(entry, completedMissions)
  const hasContent = !!entry.lesson
  const color = lessonDisplayColor(entry)
  const clickable = unlocked && hasContent

  return (
    <button
      key={entry.id}
      className={`lesson-card ${clickable ? '' : 'lesson-card-disabled'}`}
      style={{ '--accent': color }}
      onClick={() => clickable && onSelect(entry.lesson, entry.id)}
      disabled={!clickable}
    >
      <div className="lesson-card-header">
        <div className="lesson-card-title">{lessonDisplayTitle(entry)}</div>
        {entry.extra && <span className="lesson-extra-badge">EXTRA</span>}
      </div>

      {entry.lesson?.subtitle && <div className="lesson-card-subtitle">{entry.lesson.subtitle}</div>}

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
}

export function LessonSelect({ onSelect, onBack }) {
  const completedMissions = useGameStore((s) => s.completedMissions)
  const mainLessons = LESSONS.filter((entry) => !entry.extra)
  const extraLessons = LESSONS.filter((entry) => entry.extra)

  return (
    <div className="lesson-select">
      <div className="lesson-select-card">
        <button className="reading-close" onClick={onBack} aria-label="Voltar">
          ✕
        </button>

        <div className="reading-eyebrow">Aulas</div>
        <h2 className="reading-title">Escolha uma aula</h2>
        <p style={{ color: '#5c4530', fontSize: '0.85rem', marginBottom: 26 }}>
          Cada aula é um corredor próprio — suba a escada lendo as placas, ou use o modo
          leitura. Algumas só desbloqueiam depois de concluir certas fases na árvore.
        </p>

        <div className="lesson-grid">
          {mainLessons.map((entry) => (
            <LessonCard
              key={entry.id}
              entry={entry}
              completedMissions={completedMissions}
              onSelect={onSelect}
            />
          ))}
        </div>

        {extraLessons.length > 0 && (
          <div className="lesson-extra-section">
            <div className="lesson-extra-heading">
              <span>Laboratórios Extras & Experimentos</span>
              <span className="lesson-extra-badge">EXTRA</span>
            </div>
            <p className="lesson-extra-desc">
              Simulações experimentais independentes das notas principais do curso — protótipos visuais
              para testar intuições geométricas.
            </p>
            <div className="lesson-grid">
              {extraLessons.map((entry) => (
                <LessonCard
                  key={entry.id}
                  entry={entry}
                  completedMissions={completedMissions}
                  onSelect={onSelect}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
