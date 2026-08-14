/**
 * Tipos para tps.js. Os .js de lib/core/ são JS puro, então os tipos ficam
 * nesses sidecars. Só quem é importado de .ts/.tsx precisa de um, por isso
 * gauss, colorsys e shaders não têm.
 *
 * ControlPoint é [x, y, r, g, b]. No TPSModel o xy vem como
 * [x0,y0, x1,y1, ...], o weights tem 3 valores por ponto e o poly tem 9:
 * constante, coef. de x e coef. de y, um RGB cada.
 */

export type ControlPoint = [number, number, number, number, number];

export type TPSModel = {
  n: number;
  xy: Float64Array;
  weights: Float64Array;
  poly: Float64Array;
};

export function solveTPS(points: ControlPoint[], smoothing?: number): TPSModel;

export function evalTPS(
  model: TPSModel,
  x: number,
  y: number,
  out: number[],
): number[];
