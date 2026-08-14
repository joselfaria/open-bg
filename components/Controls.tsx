"use client";

/**
 * Painel de controles, todos inputs controlados. O dimension() segura o valor
 * anterior quando o novo não é número ou está fora da faixa.
 */

import {
  MAX_DIM,
  PRESETS,
  type Mode,
  type WallpaperState,
} from "@/lib/state";
import ColorGrid from "./ColorGrid";

const FIELD =
  "w-full rounded-lg border border-white/10 bg-slate-900/60 p-3 text-base " +
  "text-slate-50 outline-none transition focus:border-indigo-500 " +
  "focus:ring-2 focus:ring-indigo-500/20";

const LABEL =
  "text-sm font-semibold uppercase tracking-wider text-slate-400";

const GROUP = "flex flex-col gap-2.5";

type Props = {
  state: WallpaperState;
  patch: (p: Partial<WallpaperState>) => void;
  status: string;
  isError: boolean;
  busy: boolean;
  onDownload: () => void;
};

export default function Controls({
  state,
  patch,
  status,
  isError,
  busy,
  onDownload,
}: Props) {
  const isCustom = state.mode === "custom";

  const presetKey = `${state.width}x${state.height}`;
  const presetValue = PRESETS.some((p) => p.value === presetKey)
    ? presetKey
    : "custom";

  function dimension(raw: string, fallback: number): number {
    const v = Math.round(Number(raw));
    if (!Number.isFinite(v) || v < 1 || v > MAX_DIM) return fallback;
    return v;
  }

  return (
    <div
      className="sticky top-8 flex h-fit flex-col gap-6 rounded-2xl border
                 border-white/10 bg-slate-800/70 p-8 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)]
                 backdrop-blur-xl max-md:static"
    >
      <div className={GROUP}>
        <label className={LABEL} htmlFor="mode">
          Modo
        </label>
        <select
          id="mode"
          className={FIELD}
          value={state.mode}
          onChange={(e) => patch({ mode: e.target.value as Mode })}
        >
          <option value="random">Aleatório</option>
          <option value="custom">Customizado (3x3)</option>
        </select>
      </div>

      {isCustom ? (
        <div className={GROUP}>
          <label className={LABEL}>Cores da grade</label>
          <ColorGrid
            colors={state.colors}
            onChange={(i, value) => {
              const colors = state.colors.slice();
              colors[i] = value;
              patch({ colors });
            }}
          />
        </div>
      ) : (
        <div className={GROUP}>
          <label className={LABEL} htmlFor="hue">
            Tonalidade base
          </label>
          <input
            id="hue"
            type="range"
            min={0}
            max={1}
            step={0.001}
            value={state.hue}
            onChange={(e) => patch({ hue: Number(e.target.value) })}
            className="w-full cursor-pointer accent-indigo-500"
          />
          <button
            type="button"
            onClick={() => patch({ hue: Math.random() })}
            className="mt-1 w-full cursor-pointer rounded-xl bg-indigo-500 p-2.5
                       text-sm font-bold text-white shadow-lg shadow-indigo-500/30
                       transition hover:-translate-y-0.5 hover:bg-indigo-600
                       hover:shadow-xl hover:shadow-indigo-500/40 active:translate-y-0"
          >
            Sortear
          </button>
        </div>
      )}

      <div className={GROUP}>
        <label className={LABEL} htmlFor="smoothing">
          Suavização
        </label>
        <input
          id="smoothing"
          type="number"
          step={0.1}
          min={0}
          className={FIELD}
          value={state.smoothing}
          onChange={(e) => {
            const v = Number(e.target.value);
            if (Number.isFinite(v) && v >= 0) patch({ smoothing: v });
          }}
        />
      </div>

      <div className={GROUP}>
        <label className={LABEL} htmlFor="preset">
          Resolução
        </label>
        <select
          id="preset"
          className={FIELD}
          value={presetValue}
          onChange={(e) => {
            if (e.target.value === "custom") return;
            const [w, h] = e.target.value.split("x").map(Number);
            patch({ width: w, height: h });
          }}
        >
          {PRESETS.map((p) => (
            <option key={p.value} value={p.value}>
              {p.label}
            </option>
          ))}
          <option value="custom">Personalizado</option>
        </select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className={GROUP}>
          <label className={LABEL} htmlFor="width">
            Largura
          </label>
          <input
            id="width"
            type="number"
            min={1}
            max={MAX_DIM}
            step={1}
            className={FIELD}
            value={state.width}
            onChange={(e) =>
              patch({ width: dimension(e.target.value, state.width) })
            }
          />
        </div>
        <div className={GROUP}>
          <label className={LABEL} htmlFor="height">
            Altura
          </label>
          <input
            id="height"
            type="number"
            min={1}
            max={MAX_DIM}
            step={1}
            className={FIELD}
            value={state.height}
            onChange={(e) =>
              patch({ height: dimension(e.target.value, state.height) })
            }
          />
        </div>
      </div>

      <button
        type="button"
        onClick={onDownload}
        disabled={busy}
        className="mt-4 w-full cursor-pointer rounded-xl bg-emerald-500 p-4 text-base
                   font-bold text-white shadow-lg shadow-emerald-500/30 transition
                   hover:-translate-y-0.5 hover:bg-emerald-600 hover:shadow-xl
                   hover:shadow-emerald-500/40 active:translate-y-0
                   disabled:translate-y-0 disabled:cursor-not-allowed
                   disabled:bg-slate-600 disabled:shadow-none"
      >
        Baixar PNG
      </button>

      <p
        className={`m-0 min-h-[1.2em] text-sm font-medium ${
          isError ? "text-red-400" : "text-slate-400"
        }`}
        role="status"
      >
        {status}
      </p>
    </div>
  );
}
