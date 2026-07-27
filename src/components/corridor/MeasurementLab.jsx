import { useRef, useState } from 'react'
import { MathText } from '../../utils/MathText'

// x(t) = v0*t + 0.5*a*t² -> velocidade média em [0, Δt] = v0 + 0.5*a*Δt,
// que converge pra v0 (a velocidade instantânea em t=0) conforme Δt cai.
function positionAt(t, v0, a) {
  return v0 * t + 0.5 * a * t * t
}

export function MeasurementLab({ simulation, originDistance, onDrive, onComplete }) {
  const [referenceMarked, setReferenceMarked] = useState(false)
  const [measurements, setMeasurements] = useState([])
  const [running, setRunning] = useState(false)
  const rafRef = useRef(null)

  const { v0, a, deltaOptions, minMeasurements } = simulation
  const enoughMeasurements = measurements.length >= minMeasurements

  const runMeasurement = (deltaT) => {
    if (running) return
    setRunning(true)
    const start = performance.now()

    const tick = (now) => {
      const elapsed = Math.min(deltaT, (now - start) / 1000)
      const x = positionAt(elapsed, v0, a)
      onDrive(originDistance + x)

      if (elapsed < deltaT) {
        rafRef.current = requestAnimationFrame(tick)
      } else {
        const deltaX = positionAt(deltaT, v0, a)
        const avgV = deltaX / deltaT
        setMeasurements((prev) => [...prev, { deltaT, deltaX, avgV }])
        setRunning(false)
        // volta a raposa pro início do laboratório, pronta pra próxima medição
        onDrive(originDistance)
      }
    }

    rafRef.current = requestAnimationFrame(tick)
  }

  return (
    <div className="lab-panel">
      <div className="lab-eyebrow">Fase obrigatória — Laboratório</div>
      <h2 className="lab-title">Medindo o movimento</h2>

      {!referenceMarked ? (
        <>
          <p className="lab-text">
            Antes de qualquer medida, precisamos de um referencial. Marque a posição atual da
            raposa como a <strong>origem</strong> — é em relação a esse ponto que toda posição,
            daqui pra frente, vai ser medida.
          </p>
          <button className="btn btn-primary" style={{ '--accent': '#4fc3e0' }} onClick={() => setReferenceMarked(true)}>
            Marcar este ponto como referencial (x = 0)
          </button>
        </>
      ) : (
        <>
          <p className="lab-text">
            Referencial marcado. Agora vamos fazer uma bateria de medidas: escolha um intervalo{' '}
            <MathText text="$\Delta t$" />, e a raposa vai se mover por exatamente esse tempo — a
            gente mede o quanto ela andou (<MathText text="$\Delta x$" />) e calcula{' '}
            <MathText text="$v_{\text{média}} = \Delta x / \Delta t$" />. Repita com{' '}
            <MathText text="$\Delta t$" /> cada vez menor.
          </p>

          <div className="lab-delta-options">
            {deltaOptions.map((dt) => (
              <button
                key={dt}
                className="lab-delta-btn"
                disabled={running}
                onClick={() => runMeasurement(dt)}
              >
                Δt = {dt}s
              </button>
            ))}
          </div>

          {measurements.length > 0 && (
            <table className="lab-table">
              <thead>
                <tr>
                  <th>Δt (s)</th>
                  <th>Δx (m)</th>
                  <th>v média (m/s)</th>
                </tr>
              </thead>
              <tbody>
                {measurements.map((m, i) => (
                  <tr key={i}>
                    <td>{m.deltaT}</td>
                    <td>{m.deltaX.toFixed(3)}</td>
                    <td>{m.avgV.toFixed(3)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {enoughMeasurements && (
            <div className="lab-insight">
              Percebeu? Conforme Δt diminui, v_média vai se estabilizando perto de um valor —
              essa é a ideia de velocidade <strong>instantânea</strong>: o limite de Δx/Δt quando
              Δt tende a zero.
            </div>
          )}

          <button
            className="btn btn-primary"
            style={{ '--accent': '#4fc3e0', marginTop: 16 }}
            disabled={!enoughMeasurements || running}
            onClick={onComplete}
          >
            {enoughMeasurements ? 'Continuar →' : `Faça mais ${minMeasurements - measurements.length} medição(ões) com Δt menor`}
          </button>
        </>
      )}
    </div>
  )
}
