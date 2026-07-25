export const SOIL_RADIUS = 6.6
export const SOIL_BOTTOM_RATIO = 0.92
export const SOIL_DEPTH = 7.4

// Raio da parede do buraco numa altura y (y <= 0, 0 = rebordo/nível do
// chão). Usado tanto pra desenhar a parede quanto pra a câmera saber até
// onde pode se afastar sem atravessar terra.
export function pitWallRadiusAt(y) {
  const depthFrac = Math.min(1, Math.max(0, -y / SOIL_DEPTH))
  return SOIL_RADIUS + (SOIL_RADIUS * SOIL_BOTTOM_RATIO - SOIL_RADIUS) * depthFrac
}
