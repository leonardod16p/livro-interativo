import { useMemo, useState } from 'react'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import { MathText } from '../../../utils/MathText'
import { ViewportCanvas } from '../primitives/ViewportCanvas'
import { Arrow3D } from '../primitives/Arrow3D'

const VIS_XY = 2.1
const VIS_Z = 1.45

function zHeight(u, v, h) {
  return 16 * h * u * (1 - u) * v * (1 - v)
}

function dzDv(u, v, h) {
  return 16 * h * u * (1 - u) * (1 - 2 * v)
}

function toThree(u, v, h) {
  return [(u - 0.5) * VIS_XY, zHeight(u, v, h) * VIS_Z, (0.5 - v) * VIS_XY]
}

// Integral de linha de omega ao longo do segmento (u0,v0)->(u1,v1) sobre a superfície r_h
// Usa quadratura de Gauss de 3 pontos (exata até grau 5, portanto exata para r_h e z*dx).
function edgeLineIntegral(u0, v0, u1, v1, h, preset) {
  const nodes = [0.5 - Math.sqrt(3 / 5) / 2, 0.5, 0.5 + Math.sqrt(3 / 5) / 2]
  const weights = [5 / 18, 8 / 18, 5 / 18]
  const du = u1 - u0
  const dv = v1 - v0
  let sum = 0

  for (let k = 0; k < 3; k++) {
    const t = nodes[k]
    const u = u0 + du * t
    const v = v0 + dv * t
    const base = 0.5 * (-v * du + u * dv)
    const extra = preset === 'with-z' ? zHeight(u, v, h) * du : 0
    sum += weights[k] * (base + extra)
  }

  return sum
}

// Densidade do pullback r_h*(d omega) no ponto (u, v)
function pullbackDensity(u, v, h, preset) {
  if (preset === 'with-z') {
    return 1 - dzDv(u, v, h)
  }
  return 1
}

function densityColor(val, sign) {
  const signed = val * sign
  if (signed >= 0) {
    const t = Math.min(1, Math.abs(signed) / 2.2)
    return new THREE.Color('#5ccf9b').lerp(new THREE.Color('#1f7a55'), t * 0.65)
  }
  const t = Math.min(1, Math.abs(signed) / 2.2)
  return new THREE.Color('#e08585').lerp(new THREE.Color('#a3302a'), t * 0.65)
}

function StokesSurfaceMesh({ n, h, preset, flipOrientation, showCancel }) {
  const sign = flipOrientation ? -1 : 1

  const { cellMeshes, cellArrows, boundaryArrows } = useMemo(() => {
    const cells = []
    const arrows = []
    const bArrows = []
    const step = 1 / n
    const inset = 0.08 * step

    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        const u0 = i * step
        const u1 = (i + 1) * step
        const v0 = j * step
        const v1 = (j + 1) * step
        const uc = (u0 + u1) * 0.5
        const vc = (v0 + v1) * 0.5

        // Submalha 2x2 dentro da célula para acompanhar suavemente a curvatura da superfície
        const geo = new THREE.BufferGeometry()
        const positions = []
        const indices = []
        const sub = 3
        for (let sj = 0; sj <= sub; sj++) {
          const vv = v0 + (sj / sub) * step
          for (let si = 0; si <= sub; si++) {
            const uu = u0 + (si / sub) * step
            positions.push(...toThree(uu, vv, h))
          }
        }
        for (let sj = 0; sj < sub; sj++) {
          for (let si = 0; si < sub; si++) {
            const a = sj * (sub + 1) + si
            const b = a + 1
            const c = a + (sub + 1)
            const d = c + 1
            indices.push(a, b, c, b, d, c)
          }
        }
        geo.setIndex(indices)
        geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
        geo.computeVertexNormals()

        const dens = pullbackDensity(uc, vc, h, preset)
        cells.push({
          key: `cell-${i}-${j}`,
          geo,
          color: densityColor(dens, sign),
        })

        // 4 arestas da célula orientadas (anti-horário visto de +z quando sign = +1)
        const edges =
          sign === 1
            ? [
                { a: [u0 + inset, v0 + inset], b: [u1 - inset, v0 + inset], ext: j === 0 },
                { a: [u1 - inset, v0 + inset], b: [u1 - inset, v1 - inset], ext: i === n - 1 },
                { a: [u1 - inset, v1 - inset], b: [u0 + inset, v1 - inset], ext: j === n - 1 },
                { a: [u0 + inset, v1 - inset], b: [u0 + inset, v0 + inset], ext: i === 0 },
              ]
            : [
                { a: [u0 + inset, v0 + inset], b: [u0 + inset, v1 - inset], ext: i === 0 },
                { a: [u0 + inset, v1 - inset], b: [u1 - inset, v1 - inset], ext: j === n - 1 },
                { a: [u1 - inset, v1 - inset], b: [u1 - inset, v0 + inset], ext: i === n - 1 },
                { a: [u1 - inset, v0 + inset], b: [u0 + inset, v0 + inset], ext: j === 0 },
              ]

        edges.forEach((edge, eIdx) => {
          const from = toThree(edge.a[0], edge.a[1], h)
          const to = toThree(edge.b[0], edge.b[1], h)
          from[1] += 0.015
          to[1] += 0.015

          if (edge.ext) {
            bArrows.push({ key: `ext-${i}-${j}-${eIdx}`, from, to })
          } else if (showCancel) {
            arrows.push({ key: `int-${i}-${j}-${eIdx}`, from, to })
          }
        })
      }
    }

    return { cellMeshes: cells, cellArrows: arrows, boundaryArrows: bArrows }
  }, [n, h, preset, sign, showCancel])

  return (
    <group>
      {cellMeshes.map((c) => (
        <mesh key={c.key} geometry={c.geo}>
          <meshStandardMaterial color={c.color} roughness={0.58} side={THREE.DoubleSide} transparent opacity={0.84} />
        </mesh>
      ))}

      {cellArrows.map((a) => (
        <Arrow3D
          key={a.key}
          from={a.from}
          to={a.to}
          color="#a3672f"
          shaftRadius={0.011}
          headRadius={0.028}
          headLength={0.065}
          opacity={0.72}
        />
      ))}

      {boundaryArrows.map((a) => (
        <Arrow3D
          key={a.key}
          from={a.from}
          to={a.to}
          color="#e8a33d"
          shaftRadius={0.021}
          headRadius={0.052}
          headLength={0.11}
        />
      ))}

      {/* Normal global no topo da superfície para indicar a orientação de S */}
      <Arrow3D
        origin={toThree(0.5, 0.5, h)}
        dir={[0, sign, 0]}
        length={0.55}
        color={sign === 1 ? '#5ccf9b' : '#e07a5f'}
        shaftRadius={0.024}
        headRadius={0.062}
        headLength={0.14}
      />
    </group>
  )
}

export function ExteriorDerivativeStokesWidget() {
  const [n, setN] = useState(3)
  const [h, setH] = useState(0.35)
  const [preset, setPreset] = useState('flat-curl') // 'flat-curl' | 'with-z'
  const [flipOrientation, setFlipOrientation] = useState(false)
  const [showCancel, setShowCancel] = useState(true)

  const sign = flipOrientation ? -1 : 1

  const { boundaryTotal, cellsSumTotal } = useMemo(() => {
    const step = 1 / n
    let cellAcc = 0

    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        const u0 = i * step
        const u1 = (i + 1) * step
        const v0 = j * step
        const v1 = (j + 1) * step

        const circ =
          edgeLineIntegral(u0, v0, u1, v0, h, preset) +
          edgeLineIntegral(u1, v0, u1, v1, h, preset) +
          edgeLineIntegral(u1, v1, u0, v1, h, preset) +
          edgeLineIntegral(u0, v1, u0, v0, h, preset)

        cellAcc += circ * sign
      }
    }

    // Borda externa percorrida ponto a ponto (z = 0 em toda ∂S_h)
    const ext =
      (edgeLineIntegral(0, 0, 1, 0, h, preset) +
        edgeLineIntegral(1, 0, 1, 1, h, preset) +
        edgeLineIntegral(1, 1, 0, 1, h, preset) +
        edgeLineIntegral(0, 1, 0, 0, h, preset)) *
      sign

    return { boundaryTotal: ext, cellsSumTotal: cellAcc }
  }, [n, h, preset, sign])

  return (
    <div className="volume-widget">
      <ViewportCanvas camera={{ position: [2.8, 2.35, 2.8], fov: 45 }} height={320}>
        <ambientLight intensity={0.75} />
        <directionalLight position={[4, 6, 3]} intensity={1.05} />
        <StokesSurfaceMesh
          n={n}
          h={h}
          preset={preset}
          flipOrientation={flipOrientation}
          showCancel={showCancel}
        />
        <OrbitControls enablePan={false} minDistance={2.2} maxDistance={7} />
      </ViewportCanvas>

      <div className="riemann-controls">
        <div className="riemann-tabs">
          <button
            type="button"
            className={preset === 'flat-curl' ? 'active' : ''}
            onClick={() => setPreset('flat-curl')}
          >
            ω = ½(−y dx + x dy)
          </button>
          <button
            type="button"
            className={preset === 'with-z' ? 'active' : ''}
            onClick={() => setPreset('with-z')}
          >
            ω + z dx (densidade varia com h)
          </button>
        </div>

        <div className="mtw-inline-actions">
          <button
            type="button"
            className={`mtw-toggle-btn ${showCancel ? 'active' : ''}`}
            onClick={() => setShowCancel((c) => !c)}
          >
            {showCancel ? 'Ocultar setas internas canceladas' : 'Mostrar setas internas opostas'}
          </button>
          <button
            type="button"
            className={`mtw-toggle-btn ${flipOrientation ? 'active' : ''}`}
            onClick={() => setFlipOrientation((f) => !f)}
          >
            {flipOrientation ? 'Orientação de S: −n' : 'Inverter orientação de S'}
          </button>
        </div>

        <label>
          Subdivisão da malha: <strong>{n} × {n} ({n * n} células)</strong>
          <input
            type="range"
            min={1}
            max={6}
            step={1}
            value={n}
            onChange={(e) => setN(Number(e.target.value))}
          />
        </label>

        <label>
          Deformação 3D (borda ∂Sₕ fixa em z = 0): <strong>h = {h.toFixed(2)}</strong>
          <input
            type="range"
            min={0}
            max={0.6}
            step={0.02}
            value={h}
            onChange={(e) => setH(Number(e.target.value))}
          />
        </label>

        <div className="riemann-readout">
          <div>
            <MathText
              text={`Soma das ${n * n} células $\\sum \\int_{C_{ij}} d\\omega = ${cellsSumTotal.toFixed(4)}$`}
            />
          </div>
          <div>
            <MathText
              text={`Integral na borda fixa $\\int_{\\partial S_h} \\omega = ${boundaryTotal.toFixed(4)}$`}
            />
          </div>
          <div className="mtw-note-line">
            {preset === 'with-z'
              ? 'Com ω + z dx, a densidade local (1 − ∂ᵥz) muda em cada célula ao estufar Sₕ — mas as arestas internas se cancelam e o total na borda fixa segue idêntico!'
              : 'Todas as arestas internas aparecem em pares opostos que se anulam; só sobrevive o contorno dourado ∂Sₕ.'}
          </div>
        </div>
      </div>
    </div>
  )
}
