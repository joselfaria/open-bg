"use client";

/**
 * Estado do gerador, sincronizado com o hash da URL nos dois sentidos.
 *
 * A leitura tem que ficar num efeito. A página é pré-renderizada em build, e
 * tanto Math.random() quanto location.hash dariam markup diferente no
 * cliente. O disable do lint logo abaixo é por causa disso. O `initialized`
 * evita que a escrita apague com DEFAULTS o hash que o usuário acabou de
 * abrir.
 *
 * O debounce é necessário mesmo. O App Router integra cada
 * history.replaceState ao estado do router, e escrevendo a cada frame um
 * arraste do slider gerava umas 300 atualizações.
 */

import { useCallback, useEffect, useState } from "react";

import * as permalink from "./permalink";
import { DEFAULTS, type WallpaperState } from "./state";

const WRITE_DELAY = 200;

export function useHashState() {
  const [state, setState] = useState<WallpaperState>(DEFAULTS);
  const [initialized, setInitialized] = useState(false);

  const patch = useCallback(
    (p: Partial<WallpaperState>) => setState((s) => ({ ...s, ...p })),
    [],
  );

  useEffect(() => {
    const fromUrl = permalink.decode(window.location.hash);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setState((s) => ({ ...s, ...(fromUrl ?? { hue: Math.random() }) }));
    setInitialized(true);
  }, []);

  useEffect(() => {
    if (!initialized) return;
    const timer = setTimeout(() => permalink.write(state), WRITE_DELAY);
    return () => clearTimeout(timer);
  }, [state, initialized]);

  return { state, patch };
}
