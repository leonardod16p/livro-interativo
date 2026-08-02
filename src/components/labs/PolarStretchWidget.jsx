import { useMemo, useState } from 'react'
import { MathText } from '../../utils/MathText'

const VB = 240
const CX = VB / 2
const CY = VB / 2
const R_MAX = 3.2
const SCALE = (VB / 2 - 14) / R_MAX
const THETA_STEP = Math.PI / 8 // Δθ fixo (22,5°) — o widget foca na convergência em Δr

function polarToPx(r, theta) {
  return [CX + r * Math.cos(theta) * SCALE, CY - r * Math.sin(theta) * SCALE]
}

function sectorPath(r0, r1, t0, t1) {
  const [x1, y1] = polarToPx(r0, t0)
  const [x2, y2] = polarToPx(r1, t0)
  const [x3, y3] = polarToPx(r1, t1)
  const [x4, y4] = polarToPx(r0, t1)
  const rPx1 = r1 * SCALE
  const rPx0 = r0 * SCALE
  return `M ${x1} ${y1} L ${x2} ${y2} A ${rPx1} ${rPx1} 0 0 0 ${x3} ${y3} L ${x4} ${y4} A ${rPx0} ${rPx0} 0 0 1 ${x1} ${y1} Z`
}

function CartesianGrid({ cellSize, highlightIndex }) {
  const lines = []
  for (let v = -3; v <= 3; v++) {
    const p = VB / 2 + v * cellSize * SCALE
    lines.push(<line key={`v${v}`} x1={p} y1={0} x2={p} y2={VB} stroke="#c9a877" strokeWidth="1" />)
    lines.push(<line key={`h${v}`} x1={0} y1={p} x2={VB} y2={p} stroke="#c9a877" strokeWidth="1" />)
  }

  const hx = VB / 2 + highlightIndex * cellSize * SCALE
  const hy = VB / 2 - cellSize * SCALE

  return (
    <svg viewBox={`0 0 ${VB} ${VB}`} className="polar-svg">
      {lines}
      <rect
        x={hx}
        y={hy}
        width={cellSize * SCALE}
        height={cellSize * SCALE}
        fill="rgba(232,163,61,0.45)"
        stroke="#a3672f"
        strokeWidth="1.5"
      />
    </svg>
  )
}

function PolarGrid({ dr, r, highlightTheta }) {
  const circles = []
  for (let rr = dr; rr <= R_MAX + 0.001; rr += dr) {
    circles.push(<circle key={rr} cx={CX} cy={CY} r={rr * SCALE} fill="none" stroke="#c9a877" strokeWidth="1" />)
  }
  const radials = []
  for (let t = 0; t < Math.PI * 2; t += THETA_STEP) {
    const [x, y] = polarToPx(R_MAX, t)
    radials.push(<line key={t} x1={CX} y1={CY} x2={x} y2={y} stroke="#c9a877" strokeWidth="1" />)
  }

  return (
    <svg viewBox={`0 0 ${VB} ${VB}`} className="polar-svg">
      {circles}
      {radials}
      <path d={sectorPath(r, r + dr, highlightTheta, highlightTheta + THETA_STEP)} fill="rgba(79,195,224,0.5)" stroke="#205c6e" strokeWidth="1.5" />
    </svg>
  )
}

export function PolarStretchWidget() {
  const [r, setR] = useState(1.2)
  const [dr, setDr] = useState(0.5)

  const exact = 0.5 * THETA_STEP * ((r + dr) ** 2 - r ** 2)
  const approx = r * dr * THETA_STEP
  const error = Math.abs(exact - approx)

  // pra manter a mesma "área de célula" comparável no painel cartesiano,
  // usamos um quadrado de lado √(r·Δr·Δθ) — só pra efeito visual de
  // contraste (no cartesiano a área NÃO muda com a posição; no polar, muda)
  const cartesianCellSize = 0.9

  return (
    <div className="polar-widget">
      <div className="polar-panels">
        <div className="polar-panel">
          <div className="polar-panel-title">Grade cartesiana</div>
          <CartesianGrid cellSize={cartesianCellSize} highlightIndex={1} />
          <div className="polar-panel-caption">toda célula tem a mesma área, não importa onde está</div>
        </div>
        <div className="polar-panel">
          <div className="polar-panel-title">Grade polar</div>
          <PolarGrid dr={dr} r={r} highlightTheta={Math.PI / 6} />
          <div className="polar-panel-caption">a célula cresce conforme se afasta do centro</div>
        </div>
      </div>

      <div className="riemann-controls">
        <label>
          r = <strong>{r.toFixed(2)}</strong>
          <input type="range" min={0.1} max={2.6} step={0.02} value={r} onChange={(e) => setR(Number(e.target.value))} />
        </label>
        <label>
          Δr = <strong>{dr.toFixed(2)}</strong>
          <input type="range" min={0.05} max={1.1} step={0.01} value={dr} onChange={(e) => setDr(Number(e.target.value))} />
        </label>

        <div className="riemann-readout">
          <div>
            <MathText text={`Área exata do setor: $\\approx ${exact.toFixed(4)}$`} />
          </div>
          <div>
            <MathText text={`Aproximação $r\\,\\Delta r\\,\\Delta\\theta \\approx ${approx.toFixed(4)}$`} />
          </div>
          <div>Erro: {error.toFixed(4)} — diminua Δr pra ver o erro encolher</div>
        </div>
      </div>
    </div>
  )
}
