import React, { useMemo } from 'react';
import * as THREE from 'three';
import treeData from '../../data/tree3d.json';
import { createBarkTexture } from '../../utils/proceduralTextures.js';

// raízes principais mais grossas do que os dados originais (que eram
// finos demais pra combinar com a raposa andando ao redor delas)
const WIDTH_MULTIPLIER = 1.7;
const MIN_RADIUS = 0.09;

// os dados originais das raízes se espalham muito lateralmente (feitos
// pra uma vitrine bem mais larga) — encolhemos só no plano x/z (a
// profundidade continua igual) pra caber num buraco mais compacto e
// mais fácil de iluminar direito
const XZ_SPREAD_SCALE = 0.68

function scaleSpread(points) {
  return points.map(([x, y, z]) => [x * XZ_SPREAD_SCALE, y, z * XZ_SPREAD_SCALE]);
}

// Duas das seis raízes principais dos dados originais não nascem no
// tronco — começam soltas no meio do ar (bug dos dados, não do código).
// Isso "ancora" qualquer raiz cujo primeiro ponto esteja longe do centro
// do tronco, inserindo um ponto inicial junto à base do tronco.
function anchorToTrunk(points) {
  const [x0, y0, z0] = points[0];
  const distFromTrunk = Math.hypot(x0, y0, z0);
  if (distFromTrunk < 0.8) return points; // já nasce perto do tronco, não mexe
  return [[0, 0, 0], ...points];
}

function useTubeGeometry(points, radius) {
  return useMemo(() => {
    const vecs = points.map((p) => new THREE.Vector3(p[0], p[1], p[2]));
    const curve = new THREE.CatmullRomCurve3(vecs);
    return new THREE.TubeGeometry(curve, Math.max(8, vecs.length * 4), Math.max(radius, MIN_RADIUS), 8, false);
  }, [points, radius]);
}

function useRootTexture() {
  return useMemo(
    () => createBarkTexture({ base: '#6d4c41', dark: '#3e2723', light: '#8d6e63', seed: 42 }),
    []
  );
}

function RootTube({ curveData, withering, map, length, radiusScale = 1 }) {
  const geometry = useTubeGeometry(curveData.points, (curveData.width / 2) * radiusScale);
  const color = withering ? '#6d4c41' : '#ffffff';

  useMemo(() => {
    map.repeat.set(2, Math.max(1, Math.round(length)));
    map.needsUpdate = true;
  }, [map, length]);

  return (
    <mesh geometry={geometry} castShadow receiveShadow>
      <meshStandardMaterial
        map={map}
        color={color}
        roughness={0.95}
        metalness={0}
        opacity={withering ? 0.8 : 1}
        transparent={withering}
      />
    </mesh>
  );
}

// gerador determinístico simples (mesma semente sempre dá o mesmo resultado)
function mulberry32(seed) {
  let a = seed;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Raízes secundárias: pequenos brotos mais finos saindo das raízes
// principais, pra dar a sensação de uma raiz mais densa/cheia sem precisar
// de novos dados 3D — puramente derivado das curvas existentes.
function buildSecondaryRoots(mainCurves) {
  const rand = mulberry32(777);
  const extras = [];

  mainCurves.forEach((curve, ci) => {
    const pts = curve.points;
    if (pts.length < 3) return;

    const branchCount = 4; // dobrado: 4 brotos finos por raiz principal (era 2)
    for (let b = 0; b < branchCount; b++) {
      const startFrac = 0.35 + rand() * 0.4; // começa em algum ponto do meio da raiz
      const startIdx = Math.min(pts.length - 2, Math.floor(startFrac * pts.length));
      const start = pts[startIdx];
      const next = pts[Math.min(pts.length - 1, startIdx + 1)];

      const dirX = next[0] - start[0];
      const dirY = next[1] - start[1];
      const dirZ = next[2] - start[2];

      // desvia o broto pra um lado, continuando a descer um pouco mais
      const sway = (rand() - 0.5) * 1.6;
      const swayZ = (rand() - 0.5) * 1.2;
      const branchLen = 1.4 + rand() * 1.6;

      const mid = [
        start[0] + dirX * 1.5 + sway * 0.6,
        start[1] + dirY * 1.5 - branchLen * 0.4,
        start[2] + dirZ * 1.5 + swayZ * 0.6,
      ];
      const end = [
        start[0] + dirX * 2.5 + sway,
        start[1] + dirY * 2.5 - branchLen,
        start[2] + dirZ * 2.5 + swayZ,
      ];

      extras.push({
        points: [start, mid, end],
        width: Math.max(0.05, curve.width * 0.35),
        id: `${ci}-${b}`,
      });
    }
  });

  return extras;
}

export default function Roots({ withering }) {
  const barkMap = useRootTexture();

  // raízes principais com o "vazamento" no ar já corrigido
  const anchoredCurves = useMemo(
    () => treeData.rootCurves.map((c) => ({ ...c, points: anchorToTrunk(scaleSpread(c.points)) })),
    []
  );
  const secondaryRoots = useMemo(() => buildSecondaryRoots(anchoredCurves), [anchoredCurves]);

  return (
    <group>
      {anchoredCurves.map((curveData, i) => {
        // uma textura por tubo (repeat próprio), clonada da base gerada uma única vez
        const map = i === 0 ? barkMap : barkMap.clone();
        const length = curveData.points.length * 0.5;
        return (
          <RootTube
            key={i}
            curveData={curveData}
            withering={withering}
            map={map}
            length={length}
            radiusScale={WIDTH_MULTIPLIER}
          />
        );
      })}

      {secondaryRoots.map((curveData) => {
        const map = barkMap.clone();
        const length = curveData.points.length * 0.5;
        return (
          <RootTube
            key={curveData.id}
            curveData={curveData}
            withering={withering}
            map={map}
            length={length}
            radiusScale={1}
          />
        );
      })}
    </group>
  );
}
