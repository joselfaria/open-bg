/**
 * Tipos para renderer-gl.js. O maxSize é o limite da GPU e o tileSize é o lado
 * do ladrilho do export. O drawToCanvas é o preview, com Y espelhado. O
 * renderToPixels é o export, fora de tela e com a linha 0 no topo.
 */

import type { TPSModel } from "./tps";

export type Renderer = {
  gl: WebGL2RenderingContext;
  maxSize: number;
  tileSize: number;
  drawToCanvas(model: TPSModel, width: number, height: number): void;
  renderToPixels(model: TPSModel, width: number, height: number): Uint8Array;
  setDither(on: boolean): void;
  dispose(): void;
};

export function createRenderer(canvas: HTMLCanvasElement): Renderer | null;
