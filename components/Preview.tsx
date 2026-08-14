"use client";

/** Moldura do canvas. Quem define as dimensões dele é o renderer, a cada draw. */

import type { RefObject } from "react";

type Props = {
  canvasRef: RefObject<HTMLCanvasElement | null>;
};

export default function Preview({ canvasRef }: Props) {
  return (
    <div
      className="flex min-h-[500px] flex-col items-center justify-center rounded-2xl
                 border border-white/10 bg-slate-800/70 p-8
                 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] backdrop-blur-xl"
    >
      <canvas
        ref={canvasRef}
        className="block max-h-[75vh] max-w-full rounded-xl
                   shadow-[0_20px_25px_-5px_rgba(0,0,0,0.5)]"
      />
    </div>
  );
}
