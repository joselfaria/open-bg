"use client";

/**
 * Ciclo de vida do renderer WebGL2. O createRenderer compila shaders e aloca
 * programa e VAO, então tem que rodar uma vez por canvas, com dispose() no
 * cleanup. O renderer sai por ref, e não por state, senão cada draw disputaria
 * com um re-render. O `ready` avisa que já dá para ler a ref.
 */

import { useEffect, useRef, useState, type RefObject } from "react";
import { createRenderer, type Renderer } from "./core/renderer-gl";

export function useRenderer(canvasRef: RefObject<HTMLCanvasElement | null>) {
  const rendererRef = useRef<Renderer | null>(null);
  const [ready, setReady] = useState(false);
  const [hasWebGL2, setHasWebGL2] = useState(true);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const renderer = createRenderer(canvas);
    rendererRef.current = renderer;
    setHasWebGL2(renderer !== null);
    setReady(true);

    return () => {
      renderer?.dispose();
      rendererRef.current = null;
      setReady(false);
    };
  }, [canvasRef]);

  return { rendererRef, ready, hasWebGL2 };
}
