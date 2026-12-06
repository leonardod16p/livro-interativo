import { useMemo, useState } from 'react'
import { MathText } from '../../../utils/MathText'

const VB = 360
const PAD = 34
const SPAN = VB - PAD * 2

function toPx(x, y, s = 1) {
  // Mapeia coordenadas matemáticas [-0.25, 1.25] para pixels; s estica o eixo x (u = s*x)
  const uMin = -0.22 * s
  const uMax = 1.22 * s
  const yMin = -0.22
  const yMax = 1.22
  const ux = x * s
  const px = PAD + ((ux - uMin) / (uMax - uMin)) * SPAN
  const py = VB - PAD - ((y - yMin) / (yMax - yMin)) * SPAN
  return [px, py]
}

// Avalia a 1-forma omega_p(vx, vy) no ponto (x, y)
function evalOneForm(preset, x, y, vx, vy) {
  if (preset === 'exact') {
    // df = d(x + y) -> coeficientes constantes (1, 1)
    return vx + vy
  }
  // omega = 0.5 * (-y dx + x dy) -> não-exata, d omega = dx ^ dy
  return 0.5 * (-y * vx + x * vy)
}

function samplePath(mode, t) {
  // Caminhos sobre o quadrado unitário [0,1]^2 de (0,0) a (1,1)
  if (mode === 'pathA') {
    // Primeiro x: (0,0)->(1,0), depois y: (1,0)->(1,1)
    if (t <= 0.5) {
      const u = t * 2
      return { x: u, y: 0, vx: 2, vy: 0 }
    }
    const u = (t - 0.5) * 2
    return { x: 1, y: u, vx: 0, vy: 2 }
  }
  if (mode === 'pathB') {
    // Primeiro y: (0,0)->(0,1), depois x: (0,1)->(1,1)
    if (t <= 0.5) {
      const u = t * 2
      return { x: 0, y: u, vx: 0, vy: 2 }
    }
    const u = (t - 0.5) * 2
    return { x: u, y: 1, vx: 2, vy: 0 }
  }
  // Volta fechada: pathA seguida do inverso de pathB (borda anti-horária do quadrado)
  if (t <= 0.25) return { x: t * 4, y: 0, vx: 4, vy: 0 }
  if (t <= 0.5) return { x: 1, y: (t - 0.25) * 4, vx: 0, vy: 4 }
  if (t <= 0.75) return { x: 1 - (t - 0.5) * 4, y: 1, vx: -4, vy: 0 }
  return { x: 0, y: 1 - (t - 0.75) * 4, vx: 0, vy: -4 }
}

function computeLineIntegral(preset, mode, reversed, steps = 240) {
  let sum = 0
  const dt = 1 / steps
  for (let i = 0; i < steps; i++) {
    const t = (i + 0.5) * dt
    const s = samplePath(mode, t)
    const dir = reversed ? -1 : 1
    sum += evalOneForm(preset, s.x, s.y, s.vx * dir, s.vy * dir) * dt
  }
  return sum
}

function buildPathPolyline(mode, stretchS) {
  const pts = []
  const samples = 60
  for (let i = 0; i <= samples; i++) {
    const p = samplePath(mode, i / samples)
    pts.push(toPx(p.x, p.y, stretchS))
  }
  return pts.map(([px, py], i) => `${i === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)}`).join(' ')
}

function ExactSheets({ stretchS }) {
  // Para f(x, y) = x + y, os níveis globais f = c têm espaçamento igual em f:
  // x + y = c => y = c - x. Marcamos "+" no lado onde f cresce (+x, +y).
  const step = 0.25
  const levels = []
  for (let c = -0.5; c <= 2.51; c += step) {
    // Intersecta com a caixa visível [-0.22, 1.22]^2
    const x1 = -0.22
    const y1 = c - x1
    const x2 = 1.22
    const y2 = c - x2
    const [px1, py1] = toPx(x1, y1, stretchS)
    const [px2, py2] = toPx(x2, y2, stretchS)

    // Ponto médio dentro da caixa para rótulo + / -
    const midX = Math.max(0.05, Math.min(0.95, c * 0.5))
    const midY = c - midX
    const [mx, my] = toPx(midX, midY, stretchS)
    const [plusX, plusY] = toPx(midX + 0.04, midY + 0.04, stretchS)
    const [minusX, minusY] = toPx(midX - 0.04, midY - 0.04, stretchS)

    levels.push(
      <g key={c.toFixed(2)}>
        <line
          x1={px1}
          y1={py1}
          x2={px2}
          y2={py2}
          stroke="#a3672f"
          strokeOpacity="0.48"
          strokeWidth="1.4"
        />
        {midY >= -0.1 && midY <= 1.1 && Math.abs(c - Math.round(c * 2) / 2) < 0.01 && (
          <>
            <text x={plusX} y={plusY} fontSize="9" fontWeight="700" fill="#205c6e" textAnchor="middle">
              +
            </text>
            <text x={minusX} y={minusY} fontSize="9" fontWeight="700" fill="#8a3226" textAnchor="middle">
              −
            </text>
            <circle cx={mx} cy={my} r="1.2" fill="#a3672f" opacity="0.5" />
          </>
        )}
      </g>
    )
  }

  return <g clipPath="url(#mtw-oneform-clip)">{levels}</g>
}

function NonExactLocalStacks({ stretchS }) {
  // Para omega = 0.5*(-y dx + x dy), NÃO existem superfícies globais de nível.
  // Em cada ponto p da grade, congelamos os coeficientes (-y/2, x/2) e desenhamos
  // uma pequena pilha local de 3 lâminas com sinais - / + para mostrar a orientação.
  const coords = [0, 0.25, 0.5, 0.75, 1]
  const stacks = []

  for (const gx of coords) {
    for (const gy of coords) {
      const a = -0.5 * gy
      const b = 0.5 * gx
      const mag = Math.hypot(a, b)
      if (mag < 1e-4) {
        const [cx, cy] = toPx(gx, gy, stretchS)
        stacks.push(<circle key={`${gx}-${gy}`} cx={cx} cy={cy} r="2.2" fill="#7a5ea8" opacity="0.65" />)
        continue
      }

      // Vetor tangente às lâminas (núcleo de omega_p): (-b, a)
      const tx = -b / mag
      const ty = a / mag
      // Direção de incremento de omega_p (em coordenadas, sem supor métrica): (a, b)/mag^2
      const stepScale = Math.min(0.055, 0.022 / mag)
      const segHalf = 0.055

      const lines = [-1, 0, 1].map((k) => {
        const ox = gx + k * a * stepScale
        const oy = gy + k * b * stepScale
        const [x1, y1] = toPx(ox - tx * segHalf, oy - ty * segHalf, stretchS)
        const [x2, y2] = toPx(ox + tx * segHalf, oy + ty * segHalf, stretchS)
        return (
          <line
            key={k}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke={k === 1 ? '#205c6e' : k === -1 ? '#8a3226' : '#6b4d34'}
            strokeWidth={k === 0 ? '1.5' : '1.2'}
            strokeOpacity="0.82"
          />
        )
      })

      const [pxPlus, pyPlus] = toPx(gx + a * stepScale * 1.9, gy + b * stepScale * 1.9, stretchS)
      stacks.push(
        <g key={`${gx}-${gy}`}>
          {lines}
          <text x={pxPlus} y={pyPlus + 3} fontSize="8" fontWeight="700" fill="#205c6e" textAnchor="middle">
            +
          </text>
        </g>
      )
    }
  }

  return <g clipPath="url(#mtw-oneform-clip)">{stacks}</g>
}

export function OneFormPiercingWidget() {
  const [preset, setPreset] = useState('exact') // 'exact' | 'nonexact'
  const [pathMode, setPathMode] = useState('pathA') // 'pathA' | 'pathB' | 'loop'
  const [reversed, setReversed] = useState(false)
  const [stretchS, setStretchS] = useState(1)
  const [probeT, setProbeT] = useState(0.35)
  const [prediction, setPrediction] = useState(null)
  const [revealed, setRevealed] = useState(false)

  const sample = useMemo(() => {
    const raw = samplePath(pathMode, probeT)
    const dir = reversed ? -1 : 1
    return {
      x: raw.x,
      y: raw.y,
      vx: raw.vx * dir,
      vy: raw.vy * dir,
    }
  }, [pathMode, probeT, reversed])

  const instantPairing = evalOneForm(preset, sample.x, sample.y, sample.vx, sample.vy)
  const integralValue = useMemo(
    () => computeLineIntegral(preset, pathMode, reversed),
    [preset, pathMode, reversed]
  )

  const pathD = useMemo(() => buildPathPolyline(pathMode, stretchS), [pathMode, stretchS])

  const [p0x, p0y] = toPx(0, 0, stretchS)
  const [p1x, p1y] = toPx(1, 1, stretchS)
  const [curX, curY] = toPx(sample.x, sample.y, stretchS)
  const [tipX, tipY] = toPx(sample.x + sample.vx * 0.08, sample.y + sample.vy * 0.08, stretchS)

  // Fator de passo das lâminas (0.25 por fatia no caso exato)
  const sheetCountEstimate = integralValue / 0.25

  return (
    <div className="mtw-widget">
      <div className="mtw-challenge-box">
        <div className="mtw-challenge-eyebrow">Micro-desafio: experimente antes da fórmula</div>
        <p className="mtw-challenge-text">
          Compare os dois caminhos que ligam <MathText text="$(0,0)$" /> a <MathText text="$(1,1)$" />{' '}
          pelas bordas do quadrado unitário (<MathText text={'$\\gamma_A$'} /> vai primeiro em{' '}
          <MathText text="$x$" />; <MathText text={'$\\gamma_B$'} /> vai primeiro em{' '}
          <MathText text="$y$" />). Em qual caso as duas travessias dão o mesmo total?
        </p>
        <div className="mtw-prediction-row">
          <button
            type="button"
            className={prediction === 'always' ? 'active' : ''}
            onClick={() => {
              setPrediction('always')
              setRevealed(true)
            }}
          >
            Sempre dão iguais
          </button>
          <button
            type="button"
            className={prediction === 'exact-only' ? 'active' : ''}
            onClick={() => {
              setPrediction('exact-only')
              setRevealed(true)
            }}
          >
            Só quando há potencial global (exata)
          </button>
          <button
            type="button"
            className={prediction === 'never' ? 'active' : ''}
            onClick={() => {
              setPrediction('never')
              setRevealed(true)
            }}
          >
            Nunca coincidem
          </button>
        </div>
        {revealed && (
          <div className="mtw-prediction-feedback">
            {prediction === 'exact-only' ? '✓ Isso! ' : 'Quase — '}
            Para <MathText text="$df = d(x+y)$" />, tanto <MathText text={'$\\gamma_A$'} /> quanto{' '}
            <MathText text={'$\\gamma_B$'} /> furam a mesma diferença de níveis e somam{' '}
            <strong>+2</strong> (a volta fechada dá <strong>0</strong>). Já para{' '}
            <MathText text={'$\\omega = \\frac{1}{2}(-y\\,dx + x\\,dy)$'} />, as pilhas locais giram:{' '}
            <MathText text={'$\\gamma_A$'} /> dá <strong>+0.5</strong>, <MathText text={'$\\gamma_B$'} />{' '}
            dá <strong>−0.5</strong>, e fechar a volta <MathText text={'$\\gamma_A - \\gamma_B$'} />{' '}
            acumula <strong>+1</strong>!
          </div>
        )}
      </div>

      <div className="riemann-tabs">
        <button
          type="button"
          className={preset === 'exact' ? 'active' : ''}
          onClick={() => setPreset('exact')}
        >
          Exata: df = d(x + y)
        </button>
        <button
          type="button"
          className={preset === 'nonexact' ? 'active' : ''}
          onClick={() => setPreset('nonexact')}
        >
          Não-exata: ½(−y dx + x dy)
        </button>
      </div>

      <div className="riemann-rule-select">
        <button
          type="button"
          className={pathMode === 'pathA' ? 'active' : ''}
          onClick={() => setPathMode('pathA')}
        >
          Caminho γₐ (x → y)
        </button>
        <button
          type="button"
          className={pathMode === 'pathB' ? 'active' : ''}
          onClick={() => setPathMode('pathB')}
        >
          Caminho γᵦ (y → x)
        </button>
        <button
          type="button"
          className={pathMode === 'loop' ? 'active' : ''}
          onClick={() => setPathMode('loop')}
        >
          Volta γₐ − γᵦ
        </button>
      </div>

      <svg viewBox={`0 0 ${VB} ${VB}`} className="mtw-svg">
        <defs>
          <clipPath id="mtw-oneform-clip">
            <rect x={PAD} y={PAD} width={SPAN} height={SPAN} rx="6" />
          </clipPath>
          <marker
            id="mtw-vec-arrow"
            markerWidth="8"
            markerHeight="8"
            refX="6"
            refY="3.5"
            orient="auto"
          >
            <polygon points="0 0, 7 3.5, 0 7" fill="#1d6f8a" />
          </marker>
        </defs>

        <rect
          x={PAD}
          y={PAD}
          width={SPAN}
          height={SPAN}
          rx="6"
          fill="rgba(255,255,255,0.42)"
          stroke="rgba(90,60,30,0.3)"
        />

        {preset === 'exact' ? (
          <ExactSheets stretchS={stretchS} />
        ) : (
          <NonExactLocalStacks stretchS={stretchS} />
        )}

        {/* Quadrado unitário de referência */}
        <rect
          x={p0x}
          y={p1y}
          width={p1x - p0x}
          height={p0y - p1y}
          fill="none"
          stroke="rgba(90,60,30,0.22)"
          strokeDasharray="4 4"
        />

        {/* Percurso selecionado */}
        <path
          d={pathD}
          fill="none"
          stroke={pathMode === 'loop' ? '#7a5ea8' : '#205c6e'}
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Pontos de início e fim */}
        <circle cx={p0x} cy={p0y} r="4.5" fill="#3a2818" />
        <text x={p0x - 8} y={p0y + 14} fontSize="10" fill="#3a2818" fontWeight="600">
          (0,0)
        </text>
        {pathMode !== 'loop' && (
          <>
            <circle cx={p1x} cy={p1y} r="4.5" fill="#a3672f" />
            <text x={p1x - 14} y={p1y - 8} fontSize="10" fill="#a3672f" fontWeight="600">
              (1,1)
            </text>
          </>
        )}

        {/* Seta do vetor tangente no ponto móvel */}
        <line
          x1={curX}
          y1={curY}
          x2={tipX}
          y2={tipY}
          stroke="#1d6f8a"
          strokeWidth="2.8"
          markerEnd="url(#mtw-vec-arrow)"
        />
        <circle cx={curX} cy={curY} r="4" fill="#e8a33d" stroke="#3a2818" strokeWidth="1.2" />
      </svg>

      <div className="riemann-controls">
        <div className="mtw-inline-actions">
          <button
            type="button"
            className={`mtw-toggle-btn ${reversed ? 'active' : ''}`}
            onClick={() => setReversed((r) => !r)}
          >
            {reversed ? '↺ Percurso invertido (−γ)' : '↻ Inverter percurso (−γ)'}
          </button>
        </div>

        <label>
          Posição ao longo da curva t = <strong>{probeT.toFixed(2)}</strong>
          <input
            type="range"
            min={0.02}
            max={0.98}
            step={0.01}
            value={probeT}
            onChange={(e) => setProbeT(Number(e.target.value))}
          />
        </label>

        <label>
          Esticamento de coordenada u = s·x: <strong>s = {stretchS.toFixed(2)}</strong>
          <input
            type="range"
            min={0.6}
            max={2}
            step={0.05}
            value={stretchS}
            onChange={(e) => setStretchS(Number(e.target.value))}
          />
        </label>

        <div className="riemann-readout">
          <div>
            <MathText
              text={`Emparelhamento local $\\omega_p(\\dot{\\gamma}) = ${instantPairing.toFixed(2)}$ (lâminas por unidade de $t$)`}
            />
          </div>
          <div>
            <MathText
              text={`Integral no percurso: $\\int_{${reversed ? '-\\gamma' : '\\gamma'}} \\omega = ${integralValue.toFixed(3)}$`}
            />
            {preset === 'exact' && (
              <span> ({sheetCountEstimate.toFixed(1)} intervalos de Δf = 0,25)</span>
            )}
          </div>
          <div className="mtw-note-line">
            <MathText
              text={
                stretchS === 1
                  ? 'Sem métrica: estique u = s·x acima para ver dx = du/s e u̇ = s·ẋ manterem a contagem idêntica.'
                  : `Sob u = ${stretchS.toFixed(2)}x, dx = du/${stretchS.toFixed(2)} e u̇ = ${stretchS.toFixed(2)}ẋ: a integral segue exata em ${integralValue.toFixed(3)}.`
              }
            />
          </div>
        </div>
      </div>
    </div>
  )
}
