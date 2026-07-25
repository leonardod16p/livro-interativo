import { useGameStore } from '../state/useGameStore'
import { BRANCHES } from '../data/branches'

const FORK_ZONE = 0.025 // distância (em t) dentro da qual o prompt aparece

export function ForkPrompt() {
  const activeTrack = useGameStore((s) => s.activeTrack)
  const pathProgress = useGameStore((s) => s.pathProgress)
  const enterBranch = useGameStore((s) => s.enterBranch)
  const exitBranch = useGameStore((s) => s.exitBranch)
  const activeMission = useGameStore((s) => s.activeMission)

  if (activeMission) return null // não atrapalha enquanto uma lição está aberta

  if (activeTrack !== 'main') {
    const branch = BRANCHES.find((b) => b.id === activeTrack)
    return (
      <div className="fork-prompt fork-prompt-return" style={{ pointerEvents: 'all' }}>
        <div className="fork-branch-label" style={{ color: branch?.color }}>
          {branch?.title}
        </div>
        <button className="btn btn-ghost" onClick={exitBranch}>
          ← Voltar pro tronco principal
        </button>
      </div>
    )
  }

  // cada ramificação tem seu próprio ponto de entrada, no tronco central —
  // não é uma escolha entre as três, é só "tem uma aqui perto, quer entrar?"
  const nearby = BRANCHES.find((b) => Math.abs(pathProgress - b.forkT) < FORK_ZONE)
  if (!nearby) return null

  return (
    <div className="fork-prompt" style={{ pointerEvents: 'all' }}>
      <div className="fork-title">Um tronco se ramifica aqui</div>
      <div className="fork-options">
        <button
          className="fork-btn"
          style={{ '--accent': nearby.color }}
          onClick={() => enterBranch(nearby.id)}
        >
          Entrar em {nearby.title}
        </button>
      </div>
    </div>
  )
}
