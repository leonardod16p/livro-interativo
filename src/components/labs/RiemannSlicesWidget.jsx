import { useMemo, useState } from 'react'
import { MathText } from '../../utils/MathText'

// Forma de exemplo: L(h) = largura numa altura h — um "vaso" curvo, fácil
// de enxergar a convergência das fatias. H = altura total do objeto.
const H = 4
function L(h) {
  return 1.5 + 1.2 * Math.sin((Math.PI * h) / H)
}
// valor exato de ∫₀⁴ L(h) dh, calculado analiticamente (fórmula fechada),
// só pra comparar com a soma de Riemann
const TRUE_AREA = 6 + 9.6 / Math.PI

const VB_W = 460
const VB_H = 380
const PAD_TOP = 26
const PAD_BOTTOM = 34
const AXIS_X = 64
const SCALE_X = 92
const PLOT_H = VB_H - PAD_TOP - PAD_BOTTOM

function hToY(h) {
  return PAD_TOP + (1 - h / H) * PLOT_H
}

function shapeOutlinePath(samples = 90) {
  let d = ''
  for (let i = 0; i <= samples; i++) {
    const h = (i / samples) * H
    const x = AXIS_X + L(h) * SCALE_X
    const y = hToY(h)
    d += (i === 0 ? 'M' : 'L') + x + ' ' + y + ' '
  }
  d += `L ${AXIS_X} ${hToY(H)} L ${AXIS_X} ${hToY(0)} Z`
  return d
}

const SAMPLE_RULES = {
  left: (i, dh) => i * dh,
  mid: (i, dh) => (i + 0.5) * dh,
  right: (i, dh) => (i + 1) * dh,
}

function numericIntegral(upTo, steps = 400) {
  const dh = upTo / steps
  let sum = 0
  for (let i = 0; i < steps; i++) sum += L((i + 0.5) * dh) * dh
  return sum
}

export function RiemannSlicesWidget() {
  const [n, setN] = useState(6)
  const [rule, setRule] = useState('mid')
  const [mode, setMode] = useState('slices') // 'slices' | 'partial'
  const [partialH, setPartialH] = useState(2)

  const outline = useMemo(() => shapeOutlinePath(), [])
  const dh = H / n

  const slices = useMemo(() => {
    const sampleAt = SAMPLE_RULES[rule]
    const arr = []
    for (let i = 0; i < n; i++) {
      const hSample = sampleAt(i, dh)
      arr.push({
        i,
        width: L(hSample),
        yTop: hToY((i + 1) * dh),
        yBottom: hToY(i * dh),
      })
    }
    return arr
  }, [n, rule, dh])

  const riemannSum = slices.reduce((acc, s) => acc + s.width * dh, 0)
  const error = Math.abs(riemannSum - TRUE_AREA)
  const partialArea = useMemo(() => numericIntegral(partialH), [partialH])

  return (
    <div className="riemann-widget">
      <div className="riemann-tabs">
        <button className={mode === 'slices' ? 'active' : ''} onClick={() => setMode('slices')}>
          Refinar fatias
        </button>
        <button className={mode === 'partial' ? 'active' : ''} onClick={() => setMode('partial')}>
          Área parcial S(h)
        </button>
      </div>

      <svg viewBox={`0 0 ${VB_W} ${VB_H}`} className="riemann-svg">
        <line x1={AXIS_X} y1={hToY(0)} x2={AXIS_X} y2={hToY(H)} stroke="#6b4d34" strokeWidth="2" />
        <path d={outline} fill="rgba(122,94,168,0.1)" stroke="#7a5ea8" strokeWidth="2" />

        {mode === 'slices' &&
          slices.map((s) => (
            <rect
              key={s.i}
              x={AXIS_X}
              y={s.yTop}
              width={Math.max(0, s.width * SCALE_X)}
              height={Math.max(0, s.yBottom - s.yTop)}
              fill="rgba(122,94,168,0.38)"
              stroke="#4a3320"
              strokeWidth="1"
            />
          ))}

        {mode === 'partial' && (
          <rect
            x={AXIS_X}
            y={hToY(partialH)}
            width={SCALE_X * 2.9}
            height={Math.max(0, hToY(0) - hToY(partialH))}
            fill="rgba(79,195,224,0.22)"
          />
        )}

        {[0, 1, 2, 3, 4].map((h) => (
          <g key={h}>
            <line x1={AXIS_X - 5} y1={hToY(h)} x2={AXIS_X} y2={hToY(h)} stroke="#6b4d34" strokeWidth="1.5" />
            <text x={AXIS_X - 10} y={hToY(h) + 4} textAnchor="end" fontSize="12" fill="#6b4d34">
              {h}
            </text>
          </g>
        ))}
        <text x={AXIS_X} y={VB_H - 8} textAnchor="middle" fontSize="11" fill="#8a6a4a">
          largura L(h) →
        </text>
      </svg>

      {mode === 'slices' && (
        <div className="riemann-controls">
          <label>
            Número de fatias: <strong>{n}</strong>
            <input type="range" min={2} max={60} value={n} onChange={(e) => setN(Number(e.target.value))} />
          </label>

          <div className="riemann-rule-select">
            {['left', 'mid', 'right'].map((r) => (
              <button key={r} className={rule === r ? 'active' : ''} onClick={() => setRule(r)}>
                {r === 'left' ? 'à esquerda' : r === 'mid' ? 'ponto médio' : 'à direita'}
              </button>
            ))}
          </div>

          <div className="riemann-readout">
            <div>
              <MathText text={`Soma de Riemann: $\\sum L(h_i)\\,\\Delta h \\approx ${riemannSum.toFixed(4)}$`} />
            </div>
            <div>
              <MathText text={`Valor real: $\\int_0^4 L(h)\\,dh = ${TRUE_AREA.toFixed(4)}$`} />
            </div>
            <div>Erro: {error.toFixed(4)}</div>
          </div>
        </div>
      )}

      {mode === 'partial' && (
        <div className="riemann-controls">
          <label>
            h = <strong>{partialH.toFixed(2)}</strong>
            <input
              type="range"
              min={0}
              max={H}
              step={0.02}
              value={partialH}
              onChange={(e) => setPartialH(Number(e.target.value))}
            />
          </label>
          <div className="riemann-readout">
            <MathText
              text={`$S(${partialH.toFixed(2)}) = \\int_0^{${partialH.toFixed(2)}} L(t)\\,dt \\approx ${partialArea.toFixed(4)}$`}
            />
          </div>
        </div>
      )}
    </div>
  )
}
