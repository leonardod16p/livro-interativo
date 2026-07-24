import { svgTo3D } from './coords'

// Mesma geometria de tronco usada em Trunk.jsx e TrunkSlots.jsx no projeto
// original — repetida aqui para que a trilha da raposa fique sempre colada
// na casca real do tronco (em vez de um cilindro imaginário separado).
const RADIUS_BOTTOM = 40 / 45
const RADIUS_TOP = 22 / 45

const [, TRUNK_TOP_Y] = svgTo3D(1000, 100)
const [, TRUNK_BASE_Y] = svgTo3D(1000, 900) // = 0, nível do chão (rebordo do buraco)
export const TRUNK_HEIGHT = TRUNK_TOP_Y - TRUNK_BASE_Y

// A trilha sobe pelo tronco até um pouco antes da copa (não sobe pelos
// galhos finos).
const PATH_TOP_Y = TRUNK_HEIGHT * 0.97

// ---------- UMA ÚNICA espiral, do fundo do buraco até o topo do tronco ----------
// É a MESMA lógica de sempre (ângulo cresce direto com t, o raio é só uma
// função contínua da altura y) — só que agora ela começa debaixo do chão,
// dando voltas em torno das raízes, e continua pra cima sem nenhuma
// "quebra": ela não desce-e-volta, ela só sobe, do começo ao fim.
//
// O raio encolhe o tempo todo conforme y aumenta (mais largo lá embaixo,
// perto das raízes grossas; mais fino lá em cima, perto do topo do
// tronco) — como o raio nunca REPETE um valor já usado, a espiral nunca
// se cruza com ela mesma, não importa quantas voltas dê.
export const UNDERGROUND_FRACTION = 0.24 // fração de t gasta debaixo da terra
const GROUND_LEVEL_Y = 0.15 // logo acima do chão, onde o tronco "nasce"
const ROOT_DEPTH = 6.2 // até onde a espiral desce dentro do buraco
const ROOT_DEEP_RADIUS = 3.3 // raio no fundo do buraco, contornando as raízes
const ROOT_SURFACE_RADIUS = RADIUS_BOTTOM + 0.22 // raio ao nível do chão (bate com o tronco)

const TOTAL_TURNS = 4.6 // voltas dadas do fundo do buraco até o topo do tronco, tudo junto

export const TREE_PATH = {
  turns: TOTAL_TURNS,
  surfaceGap: 0.22, // distância da casca até o centro dos pés da raposa
  pathWidth: 0.5, // deslocamento lateral permitido (agarrado à casca/parede do buraco)
}

function easeInOut(x) {
  return 0.5 - 0.5 * Math.cos(Math.PI * x)
}

function trunkRadiusAt(y) {
  const t = Math.max(0, Math.min(1, y / TRUNK_HEIGHT))
  return RADIUS_BOTTOM + (RADIUS_TOP - RADIUS_BOTTOM) * t
}

// altura em função de t (0 = fundo do buraco, 1 = topo do tronco) — sobe o
// tempo todo, sem nunca descer
function heightAt(t) {
  if (t <= UNDERGROUND_FRACTION) {
    const local = t / UNDERGROUND_FRACTION
    return -ROOT_DEPTH * (1 - easeInOut(local))
  }
  const local = (t - UNDERGROUND_FRACTION) / (1 - UNDERGROUND_FRACTION)
  return GROUND_LEVEL_Y + (PATH_TOP_Y - GROUND_LEVEL_Y) * local
}

// raio da casca/parede em função da altura — decrescente o tempo todo
function radiusAt(y) {
  if (y <= 0) {
    const depthFrac = Math.min(1, -y / ROOT_DEPTH)
    return ROOT_DEEP_RADIUS + (ROOT_SURFACE_RADIUS - ROOT_DEEP_RADIUS) * (1 - depthFrac)
  }
  return trunkRadiusAt(y) + TREE_PATH.surfaceGap
}

/**
 * Dado um progresso t (0 = fundo do buraco de terra, ~0.24 = nível do
 * chão / o tronco começa, 1 = topo, perto da copa) e um deslocamento
 * lateral, retorna a posição 3D e o ângulo de "para onde olhar" nesse
 * ponto da trilha — uma espiral única e contínua do começo ao fim.
 */
export function pointOnTreePath(t, lateral = 0) {
  const clampedT = Math.max(0, Math.min(1, t))
  const y = heightAt(clampedT)
  const angle = clampedT * TOTAL_TURNS * Math.PI * 2
  const radius = radiusAt(y) + lateral

  const x = Math.cos(angle) * radius
  const z = Math.sin(angle) * radius

  // derivada numérica simples (direção de quem está subindo/andando)
  const EPS = 0.0015
  const t2 = Math.min(1, clampedT + EPS)
  const y2 = heightAt(t2)
  const angle2 = t2 * TOTAL_TURNS * Math.PI * 2
  const radius2 = radiusAt(y2) + lateral
  const dx = Math.cos(angle2) * radius2 - x
  const dz = Math.sin(angle2) * radius2 - z
  const len = Math.hypot(dx, dz) || 1

  return {
    position: [x, y, z],
    dir: [dx / len, dz / len],
    angle,
    yaw: Math.atan2(dx / len, dz / len),
  }
}

export function clampLateral(l) {
  const half = TREE_PATH.pathWidth / 2
  return Math.min(half, Math.max(-half, l))
}
