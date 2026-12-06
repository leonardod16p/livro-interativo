import { useState } from 'react'
import { useGameStore } from '../state/useGameStore'
import { PHASES } from '../data/phases'
import { BRANCHES } from '../data/branches'
import { LESSONS, lessonDisplayTitle } from '../data/lessons'

export function ProgressPanel() {
  const [open, setOpen] = useState(false)
  const completedMissions = useGameStore((s) => s.completedMissions)
  const completedLessons = useGameStore((s) => s.completedLessons)

  const mainDone = PHASES.filter((p) => completedMissions.includes(p.id)).length
  const subPhases = BRANCHES.flatMap((b) => b.subPhases)
  const subDone = subPhases.filter((s) => completedMissions.includes(s.id)).length
  const lessonsWithContent = LESSONS.filter((l) => l.lesson && !l.extra)
  const lessonsDone = lessonsWithContent.filter((l) => completedLessons.includes(l.lesson.id)).length
  const extraLessons = LESSONS.filter((l) => l.lesson && l.extra)
  const extrasDone = extraLessons.filter((l) => completedLessons.includes(l.lesson.id)).length

  return (
    <div className="progress-panel-wrap">
      <button
        className="corridor-link"
        style={{ pointerEvents: 'all' }}
        onClick={() => setOpen((o) => !o)}
      >
        📊 Progresso ({mainDone}/{PHASES.length})
      </button>

      {open && (
        <div className="progress-panel" style={{ pointerEvents: 'all' }}>
          <div className="progress-panel-section">
            <div className="progress-panel-heading">
              Fases principais — {mainDone}/{PHASES.length}
            </div>
            <ul className="progress-list">
              {PHASES.map((p) => (
                <li key={p.id} className={completedMissions.includes(p.id) ? 'done' : ''}>
                  {completedMissions.includes(p.id) ? '✓' : '○'} {p.title}
                </li>
              ))}
            </ul>
          </div>

          <div className="progress-panel-section">
            <div className="progress-panel-heading">
              Submundos <span className="progress-extra-tag">extra</span> — {subDone}/{subPhases.length}
            </div>
            {BRANCHES.map((b) => (
              <div key={b.id} className="progress-branch-group">
                <div className="progress-branch-title">{b.title}</div>
                <ul className="progress-list">
                  {b.subPhases.map((s) => (
                    <li key={s.id} className={completedMissions.includes(s.id) ? 'done' : ''}>
                      {completedMissions.includes(s.id) ? '✓' : '○'} {s.title}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="progress-panel-section">
            <div className="progress-panel-heading">
              Aulas — {lessonsDone}/{lessonsWithContent.length}
            </div>
            <ul className="progress-list">
              {lessonsWithContent.map((l) => (
                <li key={l.id} className={completedLessons.includes(l.lesson.id) ? 'done' : ''}>
                  {completedLessons.includes(l.lesson.id) ? '✓' : '○'} {lessonDisplayTitle(l)}
                </li>
              ))}
            </ul>
          </div>

          {extraLessons.length > 0 && (
            <div className="progress-panel-section">
              <div className="progress-panel-heading">
                Laboratórios <span className="progress-extra-tag">extra</span> — {extrasDone}/{extraLessons.length}
              </div>
              <ul className="progress-list">
                {extraLessons.map((l) => (
                  <li key={l.id} className={completedLessons.includes(l.lesson.id) ? 'done' : ''}>
                    {completedLessons.includes(l.lesson.id) ? '✓' : '○'} {lessonDisplayTitle(l)}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
