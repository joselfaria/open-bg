/**
 * Avaliação do TPS em CPU. É o fallback de quem não tem WebGL2. Escreve RGBA
 * em `out` e devolve o próprio `out`.
 *
 * Os dois helpers copiam o numpy da referência. O linspace01 calcula
 * step = 1/(n-1) uma vez e multiplica por i, porque i*(1/(n-1)) e i/(n-1) não
 * dão o mesmo último bit. O toByte trunca, que é o que o astype(np.uint8)
 * faz; com Math.round quase todo pixel sai 1 fora. O teste invertido dele
 * também pega NaN.
 */

import { evalTPS } from "./tps.js";

function linspace01(n) {
  const xs = new Float64Array(n);
  if (n <= 1) return xs;
  const step = 1.0 / (n - 1);
  for (let i = 0; i < n; i++) xs[i] = i * step;
  xs[n - 1] = 1.0;
  return xs;
}

function toByte(v) {
  if (!(v > 0)) return 0;
  if (v >= 255) return 255;
  return Math.trunc(v);
}

export function renderCPU(model, width, height, out) {
  const xs = linspace01(width);
  const ys = linspace01(height);
  const rgb = [0, 0, 0];

  let p = 0;
  for (let j = 0; j < height; j++) {
    const y = ys[j];
    for (let i = 0; i < width; i++) {
      evalTPS(model, xs[i], y, rgb);
      out[p++] = toByte(rgb[0]);
      out[p++] = toByte(rgb[1]);
      out[p++] = toByte(rgb[2]);
      out[p++] = 255;
    }
  }
  return out;
}
