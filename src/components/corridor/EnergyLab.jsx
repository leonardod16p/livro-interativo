import { useEffect, useState } from 'react'
import { MathText } from '../../utils/MathText'

const DROP_MS = 1100
const EMBED_MS = 500

// pequeno componente-ponte: a animação de verdade roda dentro do Canvas
// (EnergyRig) — esse painel de UI só precisa saber QUANDO ela termina,
// então usamos um temporizador do lado da UI com a MESMA duração usada
// lá (ver DROP_DURATION/EMBED_DURATION em EnergyRig.jsx).
function AnimWatcher({ onDone, watchKey }) {
  useEffect(() => {
    const isDrop = watchKey.startsWith('falling')
    const timer = setTimeout(onDone, isDrop ? DROP_MS : EMBED_MS)
    return () => clearTimeout(timer)
  }, [watchKey, onDone])
  return null
}

export function EnergyLab({ simulation, onPhaseChange, onComplete }) {
  const { mass, gravity, heightOptions, depthOptions, minTrials } = simulation

  const [height, setHeight] = useState(null)
  const [phase, setPhase] = useState('idle') // idle -> falling -> landed -> embedding -> resting
  const [phaseKey, setPhaseKey] = useState(0)
  const [impactV, setImpactV] = useState(null)
  const [pendingDepth, setPendingDepth] = useState(null)
  const [trials, setTrials] = useState([])
  const [busy, setBusy] = useState(false)

  const energy = height != null ? mass * gravity * height : null
  const enoughTrials = trials.length >= minTrials

  const startDrop = (h) => {
    setHeight(h)
    setPhase('falling')
    setPhaseKey((k) => k + 1)
    setBusy(true)
    onPhaseChange?.('falling', h, 0)
  }

  const handleDropDone = () => {
    const v = Math.sqrt(2 * gravity * height)
    setImpactV(v)
    setPhase('landed')
    setBusy(false)
    onPhaseChange?.('landed', height, 0)
  }

  const startEmbed = (depth) => {
    setPendingDepth(depth)
    setPhase('embedding')
    setPhaseKey((k) => k + 1)
    setBusy(true)
    onPhaseChange?.('embedding', height, depth)
  }

  const handleEmbedDone = () => {
    const F = energy / pendingDepth
    setTrials((prev) => [...prev, { depth: pendingDepth, F, W: F * pendingDepth }])
    setPhase('resting')
    setBusy(false)
    onPhaseChange?.('resting', height, pendingDepth)
  }

  const handleAnimDone = () => {
    if (phase === 'falling') handleDropDone()
    else if (phase === 'embedding') handleEmbedDone()
  }

  return (
    <div className="lab-panel">
      <div className="lab-eyebrow">Fase obrigatória — Laboratório</div>
      <h2 className="lab-title">Tijolo e Estaca</h2>

      {height == null && (
        <>
          <p className="lab-text">
            Escolha de que altura o tijolo (massa $m={mass}$ kg) vai cair sobre a estaca.
          </p>
          <div className="lab-delta-options">
            {heightOptions.map((h) => (
              <button key={h} className="lab-delta-btn" onClick={() => startDrop(h)}>
                h = {h} m
              </button>
            ))}
          </div>
        </>
      )}

      {height != null && phase === 'falling' && <p className="lab-text">Soltando o tijolo...</p>}

      {height != null && phase !== 'falling' && impactV != null && (
        <>
          <p className="lab-text">
            Energia no momento da queda: <MathText text={`$E = mgh = ${energy.toFixed(1)}$ J`} />
            <br />
            Velocidade de impacto: <MathText text={`$v = \\sqrt{2gh} = ${impactV.toFixed(2)}$ m/s`} />
          </p>

          <p className="lab-text">
            Agora escolha o tipo de solo/estaca — quanto o tijolo vai penetrar antes de parar
            completamente:
          </p>

          <div className="lab-delta-options">
            {depthOptions.map((opt) => (
              <button
                key={opt.depth}
                className="lab-delta-btn"
                disabled={busy}
                onClick={() => startEmbed(opt.depth)}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {trials.length > 0 && (
            <table className="lab-table">
              <thead>
                <tr>
                  <th>Penetração (m)</th>
                  <th>Força F (N)</th>
                  <th>Trabalho W (J)</th>
                </tr>
              </thead>
              <tbody>
                {trials.map((t, i) => (
                  <tr key={i}>
                    <td>{t.depth}</td>
                    <td>{t.F.toFixed(1)}</td>
                    <td>{t.W.toFixed(1)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {enoughTrials && (
            <div className="lab-insight">
              Repare: o trabalho W = F·h é sempre o mesmo (é a energia da queda, que não muda) —
              mas quanto <strong>maior</strong> a profundidade de penetração, <strong>menor</strong>{' '}
              a força necessária. Mesma energia, distância de frenagem maior, força menor.
            </div>
          )}

          <button
            className="btn btn-primary"
            style={{ '--accent': '#4fc3e0', marginTop: 16 }}
            disabled={!enoughTrials || busy}
            onClick={onComplete}
          >
            {enoughTrials ? 'Continuar →' : `Teste mais ${minTrials - trials.length} solo(s) diferente(s)`}
          </button>
        </>
      )}

      {(phase === 'falling' || phase === 'embedding') && (
        <AnimWatcher onDone={handleAnimDone} watchKey={`${phase}-${phaseKey}`} />
      )}
    </div>
  )
}
