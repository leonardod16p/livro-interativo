import { useMemo, useState } from 'react'

export function SequenceChallenge({ challenge, color, onComplete }) {
  const [selected, setSelected] = useState([]) // ids clicados, em ordem
  const [status, setStatus] = useState('playing') // 'playing' | 'correct' | 'wrong'

  const remaining = useMemo(
    () => challenge.items.filter((item) => !selected.includes(item.id)),
    [challenge.items, selected]
  )

  const handlePick = (id) => {
    if (status !== 'playing') return
    const next = [...selected, id]
    setSelected(next)

    if (next.length === challenge.correctOrder.length) {
      const isCorrect = next.every((v, i) => v === challenge.correctOrder[i])
      if (isCorrect) {
        setStatus('correct')
        onComplete?.()
      } else {
        setStatus('wrong')
      }
    }
  }

  const handleRetry = () => {
    setSelected([])
    setStatus('playing')
  }

  return (
    <div className="challenge-card" style={{ '--accent': color }}>
      <div className="challenge-prompt">{challenge.prompt}</div>

      <div className="challenge-selected">
        {challenge.correctOrder.map((_, i) => {
          const id = selected[i]
          const item = id ? challenge.items.find((it) => it.id === id) : null
          return (
            <div key={i} className={`challenge-slot ${item ? 'filled' : ''}`}>
              {item ? item.label : i + 1}
            </div>
          )
        })}
      </div>

      {status === 'playing' && (
        <div className="challenge-options">
          {remaining.map((item) => (
            <button key={item.id} className="challenge-chip" onClick={() => handlePick(item.id)}>
              {item.label}
            </button>
          ))}
        </div>
      )}

      {status === 'correct' && (
        <div className="challenge-feedback challenge-feedback-correct">
          ✓ {challenge.successMessage}
        </div>
      )}

      {status === 'wrong' && (
        <div className="challenge-feedback challenge-feedback-wrong">
          Ainda não é essa ordem. Tenta de novo.
          <button className="btn btn-ghost" style={{ marginTop: 10 }} onClick={handleRetry}>
            Tentar de novo
          </button>
        </div>
      )}
    </div>
  )
}
