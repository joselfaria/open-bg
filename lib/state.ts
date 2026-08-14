/**
 * Forma do estado do gerador, valores padrão e limites.
 *
 * Não sorteie nada no DEFAULTS. Ele é o que o HTML pré-renderizado usa, e um
 * valor aleatório aqui quebra a hidratação. O sorteio do hue está no
 * useHashState.
 */

export type Mode = "random" | "custom";

export type WallpaperState = {
  mode: Mode;
  hue: number;
  smoothing: number;
  width: number;
  height: number;
  colors: string[];
};

export const DEFAULTS: WallpaperState = {
  mode: "random",
  hue: 0.58,
  smoothing: 2.0,
  width: 1920,
  height: 1080,
  colors: [
    "#ff0000", "#ffffff", "#00ff00",
    "#ffa500", "#0000ff", "#ff00ff",
    "#000000", "#808080", "#800080",
  ],
};

export const MAX_DIM = 15360;

export const PRESETS: { value: string; label: string }[] = [
  { value: "1920x1080", label: "1920 × 1080 — Full HD" },
  { value: "2560x1440", label: "2560 × 1440 — QHD" },
  { value: "3840x2160", label: "3840 × 2160 — 4K" },
  { value: "7680x4320", label: "7680 × 4320 — 8K" },
  { value: "3440x1440", label: "3440 × 1440 — Ultrawide" },
  { value: "1179x2556", label: "1179 × 2556 — Celular" },
];

export const SWATCH_LABELS = [
  "Superior esquerda", "Superior centro", "Superior direita",
  "Meio esquerda", "Meio centro", "Meio direita",
  "Inferior esquerda", "Inferior centro", "Inferior direita",
];
