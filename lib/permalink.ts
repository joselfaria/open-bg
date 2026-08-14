/**
 * Estado ↔ fragmento da URL. Como tudo roda no cliente, o hash já basta para
 * cada wallpaper virar um link compartilhável.
 *
 * O encode devolve o hash sem "#". O decode aceita com ou sem, e devolve null
 * se estiver vazio. As cores só passam se vier a lista inteira e bem formada;
 * meia paleta é descartada. O write não empilha histórico.
 */

import { DEFAULTS, MAX_DIM, type WallpaperState } from "./state";

export function encode(state: WallpaperState): string {
  const p = new URLSearchParams();
  p.set("mode", state.mode);
  p.set("sm", String(state.smoothing));
  p.set("w", String(state.width));
  p.set("h", String(state.height));

  if (state.mode === "custom") {
    p.set("c", state.colors.map((c) => c.replace(/^#/, "")).join(","));
  } else {
    p.set("hue", state.hue.toFixed(4));
  }
  return p.toString();
}

function num(
  raw: string | null,
  fallback: number,
  { min = -Infinity, max = Infinity }: { min?: number; max?: number } = {},
): number {
  const v = Number(raw);
  if (!Number.isFinite(v) || v < min || v > max) return fallback;
  return v;
}

export function decode(hash: string): Partial<WallpaperState> | null {
  const raw = hash.replace(/^#/, "");
  if (!raw) return null;

  const p = new URLSearchParams(raw);
  const patch: Partial<WallpaperState> = {};

  patch.mode = p.get("mode") === "custom" ? "custom" : "random";
  patch.smoothing = num(p.get("sm"), DEFAULTS.smoothing, { min: 0, max: 1000 });
  patch.width = Math.round(num(p.get("w"), DEFAULTS.width, { min: 1, max: MAX_DIM }));
  patch.height = Math.round(num(p.get("h"), DEFAULTS.height, { min: 1, max: MAX_DIM }));
  patch.hue = num(p.get("hue"), DEFAULTS.hue, { min: 0, max: 1 });

  const c = p.get("c");
  if (c) {
    const parts = c.split(",").map((s) => s.trim());
    if (parts.length === 9 && parts.every((s) => /^[0-9a-fA-F]{6}$/.test(s))) {
      patch.colors = parts.map((s) => `#${s.toLowerCase()}`);
    }
  }
  return patch;
}

export function write(state: WallpaperState): void {
  const next = `#${encode(state)}`;
  if (next !== window.location.hash) {
    window.history.replaceState(null, "", next);
  }
}
