// O corredor é bem mais simples que a árvore: um caminho RETO (não em
// espiral) que sobe devagar conforme anda, como um corredor com uma leve
// rampa/escada — cada "página" de texto ocupa um trecho do corredor.

export const SEGMENT_LENGTH = 4.4 // comprimento (em Z) de cada página no corredor
export const CORRIDOR_WIDTH = 3.2 // distância entre as duas paredes
export const RISE_PER_SEGMENT = 0.55 // o quanto o chão sobe a cada página
export const ENTRY_LENGTH = 3 // trecho reto de entrada, antes da primeira página
export const EXIT_LENGTH = 5 // trecho reto de saída, depois da última página (onde fica o desafio)

export function corridorTotalLength(pageCount) {
  return ENTRY_LENGTH + pageCount * SEGMENT_LENGTH + EXIT_LENGTH
}

/**
 * Posição 3D ao longo do corredor. `distance` é a distância percorrida
 * (em unidades, não normalizada 0-1, pra ficar fácil de converter direto
 * pra "em que página eu estou").
 */
export function pointOnCorridor(distance, lateral = 0) {
  const z = -distance // anda pro -Z, "pra frente"
  const y = distance * (RISE_PER_SEGMENT / SEGMENT_LENGTH)
  return {
    position: [lateral, y, z],
    yaw: Math.PI, // sempre olhando pra frente, no sentido -Z
  }
}

export function pageIndexAt(distance) {
  const afterEntry = distance - ENTRY_LENGTH
  if (afterEntry < 0) return -1
  return Math.floor(afterEntry / SEGMENT_LENGTH)
}
