/**
 * Tipos para palette.js. Sem o baseHue, o randomPoints sorteia. O parseCustom
 * aceita "#FF0000,..." ou um array de 9 hex, e lança se a lista for inválida.
 */

import type { ControlPoint } from "./tps";

export const POSITIONS: [number, number][];

export function randomPoints(baseHue?: number): ControlPoint[];

export function parseCustom(colors: string | string[]): ControlPoint[];
