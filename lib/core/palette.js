/**
 * Pontos de controle da grade 3x3, na ordem topo (E→D), meio e base.
 *
 * O PARAMS desloca tonalidade, saturação e luminosidade de cada ponto a
 * partir de uma base só. É por isso que a paleta sai harmônica, e não como
 * nove cores sorteadas soltas. As duas funções devolvem [x, y, r, g, b].
 */

import { hslToRgb255 } from "./colorsys.js";

export const POSITIONS = [
  [0.0, 0.0], [0.5, 0.0], [1.0, 0.0],
  [0.0, 0.5], [0.5, 0.5], [1.0, 0.5],
  [0.0, 1.0], [0.5, 1.0], [1.0, 1.0],
];

const PARAMS = [
  [0.00, 0.85, 0.08], [0.55, 0.70, 0.06], [0.50, 0.80, 0.10],
  [0.05, 0.90, 0.45], [0.00, 0.15, 0.18], [0.48, 0.88, 0.48],
  [0.10, 0.85, 0.55], [0.25, 0.60, 0.50], [0.42, 0.88, 0.55],
];

export function randomPoints(baseHue = Math.random()) {
  return POSITIONS.map((pos, i) => {
    const [hoff, sat, lig] = PARAMS[i];
    const [r, g, b] = hslToRgb255(baseHue + hoff, sat, lig);
    return [pos[0], pos[1], r, g, b];
  });
}

export function parseCustom(colors) {
  const list = Array.isArray(colors) ? colors : String(colors).split(",");
  const hex = list.map((c) => c.trim().replace(/^#/, ""));

  if (hex.length !== 9) {
    throw new Error(`são necessárias exatamente 9 cores, recebeu ${hex.length}`);
  }

  return hex.map((c, i) => {
    if (!/^[0-9a-fA-F]{6}$/.test(c)) {
      throw new Error(`cor inválida na posição ${i + 1}: "${list[i]}"`);
    }
    return [
      POSITIONS[i][0],
      POSITIONS[i][1],
      parseInt(c.slice(0, 2), 16),
      parseInt(c.slice(2, 4), 16),
      parseInt(c.slice(4, 6), 16),
    ];
  });
}
