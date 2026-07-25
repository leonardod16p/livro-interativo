import * as THREE from 'three'
import { pointOnTreePath } from './treePath'

// Cada ramificação nasce em um ponto DIFERENTE do tronco central (t
// diferente = altura E ângulo diferentes, já que o tronco central é uma
// espiral) — por isso elas não se cruzam: cada uma tem seu próprio lugar
// de nascimento, espalhado ao longo da subida.
//
// A raposa NÃO precisa escolher só uma: dá pra visitar as três, uma de
// cada vez, conforme vai subindo o tronco central normalmente.
//
// O caminho inteiro (ida + volta) é UMA curva suave só (spline), com a
// escada girando em espiral continuamente ao longo dela — não são dois
// pedaços colados, então não tem "teleporte" nem curva quebrada na volta.
const OUT_FRAC = 0.5
const BRANCH_LENGTH = 5.5
const TOTAL_TURNS = 1.9 // voltas da escada do começo ao fim, contínuas
const BASE_RADIUS = 0.55 // grossura do tronco secundário na base — mais largo, se afasta mais rápido do tronco central
const TIP_RADIUS = 0.24
const RETURN_END_RADIUS = 0.16
const SURFACE_GAP = 0.22

// o quanto (em t do tronco central) a volta reencontra o tronco acima do
// ponto de partida — calibrado pra ficar sempre um pouco ACIMA de onde a
// própria ramificação chegou subindo, e sempre com folga antes da
// próxima fase do tronco principal
export const REJOIN_OFFSET = 0.1

export const BRANCH_PATH = {
  pathWidth: 0.4,
}

const curveCache = new Map()

// Curva-mestra de cada ramificação: um spline suave que sai do tronco
// central, se afasta bem rápido (primeiro trecho quase reto, pra não
// ficar perto da escada principal), estica até a "ponta", e faz uma
// curva arredondada de volta até reencontrar o tronco central mais
// acima — tudo em uma peça só, sem emendas.
function getBranchCurve(branch) {
  if (curveCache.has(branch.id)) return curveCache.get(branch.id)

  const fork = pointOnTreePath(branch.forkT, 0)
  const forkAngle = fork.angle + (branch.angleOffset || 0)
  const outward = new THREE.Vector3(Math.cos(forkAngle), 0, Math.sin(forkAngle))
  const up = new THREE.Vector3(0, 1, 0)

  // eixo principal: sobretudo pra fora, só um pouco pra cima (precisa ser
  // raso o bastante pra a volta conseguir reencontrar o tronco central
  // sem alcançar a próxima fase)
  const axis = outward.clone().multiplyScalar(0.95).add(up.clone().multiplyScalar(0.33)).normalize()

  const origin = new THREE.Vector3(...fork.position)
  const tip = origin.clone().addScaledVector(axis, BRANCH_LENGTH)
  const rejoinPos = pointOnTreePath(branch.forkT + REJOIN_OFFSET, 0).position
  const rejoin = new THREE.Vector3(...rejoinPos)

  // ponto intermediário da volta, "inflado" na direção de saída — é isso
  // que arredonda a curva em vez de fazer um bico
  const midReturn = tip
    .clone()
    .lerp(rejoin, 0.45)
    .addScaledVector(axis, BRANCH_LENGTH * 0.32)
    .addScaledVector(outward, BRANCH_LENGTH * 0.12)

  const points = [
    origin,
    origin.clone().addScaledVector(axis, BRANCH_LENGTH * 0.32), // sai rápido, quase reto, pra se afastar logo do tronco central
    tip,
    midReturn,
    rejoin,
  ]

  const curve = new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0.5)
  const frames = curve.computeFrenetFrames(200, false)

  const entry = { curve, frames }
  curveCache.set(branch.id, entry)
  return entry
}

function radiusAt(u) {
  if (u <= OUT_FRAC) {
    return BASE_RADIUS + (TIP_RADIUS - BASE_RADIUS) * (u / OUT_FRAC)
  }
  const f = (u - OUT_FRAC) / (1 - OUT_FRAC)
  return TIP_RADIUS + (RETURN_END_RADIUS - TIP_RADIUS) * f
}

function frameAt(branch, u) {
  const { frames } = getBranchCurve(branch)
  const idx = Math.min(frames.normals.length - 1, Math.round(u * (frames.normals.length - 1)))
  return { normal: frames.normals[idx], binormal: frames.binormals[idx] }
}

// ponto central (sem o desvio da escada) — usado pra desenhar o tubo/tronco em si
export function branchCenterAt(branch, u) {
  const { curve } = getBranchCurve(branch)
  const p = curve.getPointAt(Math.max(0, Math.min(1, u)))
  return [p.x, p.y, p.z]
}

export function branchRadiusAt(u) {
  return radiusAt(Math.max(0, Math.min(1, u)))
}

/**
 * Posição 3D (e direção) na escada em espiral ao longo da ramificação
 * inteira — uma curva suave só, do começo ao fim, sem emendas.
 */
export function pointOnBranchPath(branch, u, lateral = 0) {
  const uc = Math.max(0, Math.min(1, u))
  const { curve } = getBranchCurve(branch)
  const center = curve.getPointAt(uc)
  const { normal, binormal } = frameAt(branch, uc)

  const angle = uc * TOTAL_TURNS * Math.PI * 2
  const radius = radiusAt(uc) + SURFACE_GAP + lateral

  const position = [
    center.x + Math.cos(angle) * radius * normal.x + Math.sin(angle) * radius * binormal.x,
    center.y + Math.cos(angle) * radius * normal.y + Math.sin(angle) * radius * binormal.y,
    center.z + Math.cos(angle) * radius * normal.z + Math.sin(angle) * radius * binormal.z,
  ]

  const EPS = 0.0025
  const uc2 = Math.min(1, uc + EPS)
  const center2 = curve.getPointAt(uc2)
  const { normal: n2, binormal: b2 } = frameAt(branch, uc2)
  const angle2 = uc2 * TOTAL_TURNS * Math.PI * 2
  const radius2 = radiusAt(uc2) + SURFACE_GAP + lateral
  const position2 = [
    center2.x + Math.cos(angle2) * radius2 * n2.x + Math.sin(angle2) * radius2 * b2.x,
    center2.y + Math.cos(angle2) * radius2 * n2.y + Math.sin(angle2) * radius2 * b2.y,
    center2.z + Math.cos(angle2) * radius2 * n2.z + Math.sin(angle2) * radius2 * b2.z,
  ]

  const dx = position2[0] - position[0]
  const dz = position2[2] - position[2]
  const len = Math.hypot(dx, dz) || 1

  return {
    position,
    yaw: Math.atan2(dx / len, dz / len),
  }
}

export function clampBranchLateral(l) {
  const half = BRANCH_PATH.pathWidth / 2
  return Math.min(half, Math.max(-half, l))
}
