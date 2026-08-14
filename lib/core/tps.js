/**
 * Interpolação RBF thin-plate-spline, igual ao
 * scipy.interpolate.RBFInterpolator(kernel="thin_plate_spline", degree=1):
 *
 *     | K + λI   P | | w |   | d |
 *     |    Pᵀ    0 | | c |   | 0 |
 *
 * K[i][j] = φ(‖pᵢ-pⱼ‖²), λ = smoothing, P = [1, x, y].
 *
 * Os pontos entram como [x, y, r, g, b], com x,y em [0,1] e r,g,b em [0,255].
 * Com smoothing 0 a superfície passa exatamente por eles.
 *
 * O φ está escrito como ½·r²·log(r²) para não precisar da raiz. Não tire o
 * teste do zero: os pontos caem em 0.0/0.5/1.0 e são amostrados nesses
 * valores, aí os cantos viram NaN.
 */

import { gaussSolveInPlace } from "./gauss.js";

const N_POLY = 3;

function phi(r2) {
  return r2 > 0 ? 0.5 * r2 * Math.log(r2) : 0;
}

export function solveTPS(points, smoothing = 0) {
  const n = points.length;
  const size = n + N_POLY;

  const M = new Array(size);
  for (let i = 0; i < size; i++) M[i] = new Float64Array(size + 3);

  for (let i = 0; i < n; i++) {
    const xi = points[i][0];
    const yi = points[i][1];

    for (let j = 0; j < n; j++) {
      const dx = xi - points[j][0];
      const dy = yi - points[j][1];
      M[i][j] = phi(dx * dx + dy * dy);
    }
    M[i][i] += smoothing;

    M[i][n] = 1;
    M[i][n + 1] = xi;
    M[i][n + 2] = yi;

    M[i][size] = points[i][2];
    M[i][size + 1] = points[i][3];
    M[i][size + 2] = points[i][4];
  }

  for (let j = 0; j < n; j++) {
    M[n][j] = 1;
    M[n + 1][j] = points[j][0];
    M[n + 2][j] = points[j][1];
  }

  gaussSolveInPlace(M, size, 3);

  const xy = new Float64Array(n * 2);
  const weights = new Float64Array(n * 3);
  for (let i = 0; i < n; i++) {
    xy[i * 2] = points[i][0];
    xy[i * 2 + 1] = points[i][1];
    weights[i * 3] = M[i][size];
    weights[i * 3 + 1] = M[i][size + 1];
    weights[i * 3 + 2] = M[i][size + 2];
  }

  const poly = new Float64Array(N_POLY * 3);
  for (let i = 0; i < N_POLY; i++) {
    poly[i * 3] = M[n + i][size];
    poly[i * 3 + 1] = M[n + i][size + 1];
    poly[i * 3 + 2] = M[n + i][size + 2];
  }

  return { n, xy, weights, poly };
}

export function evalTPS(model, x, y, out) {
  const { n, xy, weights, poly } = model;

  let r = poly[0] + poly[3] * x + poly[6] * y;
  let g = poly[1] + poly[4] * x + poly[7] * y;
  let b = poly[2] + poly[5] * x + poly[8] * y;

  for (let i = 0; i < n; i++) {
    const dx = x - xy[i * 2];
    const dy = y - xy[i * 2 + 1];
    const k = phi(dx * dx + dy * dy);
    if (k === 0) continue;
    r += weights[i * 3] * k;
    g += weights[i * 3 + 1] * k;
    b += weights[i * 3 + 2] * k;
  }

  out[0] = r;
  out[1] = g;
  out[2] = b;
  return out;
}
