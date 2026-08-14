/** Tipos para renderer-cpu.js. O renderCPU escreve RGBA em `out` e o devolve. */

import type { TPSModel } from "./tps";

export function renderCPU<T extends Uint8Array | Uint8ClampedArray>(
  model: TPSModel,
  width: number,
  height: number,
  out: T,
): T;
