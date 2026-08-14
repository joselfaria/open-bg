"use client";

/**
 * Estado do gerador e as duas renderizações. O preview cabe na tela e segue o
 * estado; o export só roda no clique, em resolução cheia. É por isso que dá
 * para arrastar as cores sem travar mesmo com 8K configurado.
 *
 * O preview vai num requestAnimationFrame e o cleanup cancela o frame que
 * ficou pendente, então só o último estado do arraste chega a ser desenhado.
 * O download espera dois frames antes de começar, senão o status não aparece
 * antes de a renderização travar a thread.
 *
 * A parte da URL está em useHashState.
 */

import { useEffect, useRef, useState } from "react";

import { solveTPS, type TPSModel } from "@/lib/core/tps";
import { randomPoints, parseCustom } from "@/lib/core/palette";
import { renderCPU } from "@/lib/core/renderer-cpu";
import { type WallpaperState } from "@/lib/state";
import { useHashState } from "@/lib/useHashState";
import { useRenderer } from "@/lib/useRenderer";
import Controls from "./Controls";
import Preview from "./Preview";

const PREVIEW_MAX = 1280;

const NO_WEBGL = "Sem WebGL2 — usando o renderizador em CPU, mais lento.";

function buildModel(s: WallpaperState): TPSModel {
  const points = s.mode === "custom" ? parseCustom(s.colors) : randomPoints(s.hue);
  return solveTPS(points, s.smoothing);
}

function previewSize(width: number, height: number): [number, number] {
  const scale = Math.min(1, PREVIEW_MAX / Math.max(width, height));
  return [
    Math.max(1, Math.round(width * scale)),
    Math.max(1, Math.round(height * scale)),
  ];
}

function filename(s: WallpaperState): string {
  const tag = s.mode === "custom" ? "custom" : `h${Math.round(s.hue * 1000)}`;
  return `wallpaper_${s.width}x${s.height}_${tag}.png`;
}

async function encodePNG(
  rgba: Uint8Array | Uint8ClampedArray,
  width: number,
  height: number,
): Promise<Blob> {
  const clamped = new Uint8ClampedArray(
    rgba.buffer as ArrayBuffer,
    rgba.byteOffset,
    rgba.length,
  );
  const img = new ImageData(clamped, width, height);

  if (typeof OffscreenCanvas !== "undefined") {
    const oc = new OffscreenCanvas(width, height);
    oc.getContext("2d")!.putImageData(img, 0, 0);
    return oc.convertToBlob({ type: "image/png" });
  }

  const c = document.createElement("canvas");
  c.width = width;
  c.height = height;
  c.getContext("2d")!.putImageData(img, 0, 0);
  return new Promise((resolve, reject) => {
    c.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("falha ao codificar o PNG"))),
      "image/png",
    );
  });
}

export default function Generator() {
  const { state, patch } = useHashState();
  const [status, setStatus] = useState("");
  const [isError, setIsError] = useState(false);
  const [busy, setBusy] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { rendererRef, ready, hasWebGL2 } = useRenderer(canvasRef);

  useEffect(() => {
    if (!ready) return;

    const frame = requestAnimationFrame(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      let model: TPSModel;
      try {
        model = buildModel(state);
      } catch (err) {
        setStatus((err as Error).message);
        setIsError(true);
        return;
      }

      const [pw, ph] = previewSize(state.width, state.height);
      const renderer = rendererRef.current;

      if (renderer) {
        renderer.drawToCanvas(model, pw, ph);
      } else {
        canvas.width = pw;
        canvas.height = ph;
        const ctx = canvas.getContext("2d")!;
        const img = ctx.createImageData(pw, ph);
        renderCPU(model, pw, ph, img.data);
        ctx.putImageData(img, 0, 0);
      }

      setIsError(false);
      setStatus(hasWebGL2 ? "" : NO_WEBGL);
    });

    return () => cancelAnimationFrame(frame);
  }, [state, ready, hasWebGL2, rendererRef]);

  async function download() {
    const s = state;
    setBusy(true);
    setIsError(false);
    setStatus(`Renderizando ${s.width}×${s.height}…`);

    await new Promise((r) =>
      requestAnimationFrame(() => requestAnimationFrame(r)),
    );

    try {
      const model = buildModel(s);
      const renderer = rendererRef.current;
      const rgba = renderer
        ? renderer.renderToPixels(model, s.width, s.height)
        : renderCPU(
            model,
            s.width,
            s.height,
            new Uint8ClampedArray(s.width * s.height * 4),
          );

      const blob = await encodePNG(rgba, s.width, s.height);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename(s);
      a.click();
      URL.revokeObjectURL(url);

      setStatus(`Salvo: ${a.download}`);
    } catch (err) {
      setStatus((err as Error).message);
      setIsError(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid w-full max-w-[1400px] gap-8 md:grid-cols-[350px_1fr]">
      <Controls
        state={state}
        patch={patch}
        status={status}
        isError={isError}
        busy={busy}
        onDownload={download}
      />
      <Preview canvasRef={canvasRef} />
    </div>
  );
}
