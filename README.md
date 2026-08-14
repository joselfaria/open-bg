# Wallpaper Generator — Mesh Gradient por RBF Thin-Plate-Spline (Next.js)

Este repositório implementa um gerador de wallpapers *mesh gradient* que roda **inteiro no navegador**. As cores de uma grade 3×3 são interpoladas por uma função de base radial (*thin-plate-spline*), e o resultado é avaliado por pixel na GPU, num fragment shader WebGL2. Não há backend — o app é exportado como site estático.

> **Interpolação**: RBF *thin-plate-spline* com φ(r) = r²·log(r) e termo polinomial de grau 1
> **Suavização**: `smoothing` = λ somado à diagonal de K (0 = a superfície passa exatamente pelas 9 cores; quanto **maior**, mais suave)

---

## 🔧 Ambiente

- **Node.js** 18+ (o CI usa a 20)
- Navegador com **WebGL2** (sem ele o app cai automaticamente num renderizador em CPU, mais lento)
- Pacotes: `next` 16, `react` 19, `react-dom` 19, `typescript`, `tailwindcss` 4, `eslint`

---

## 📁 Estrutura
```
open-bg/
├─ .github/workflows/deploy.yml        # build + publicação no GitHub Pages
├─ app/
│  ├─ layout.tsx                      # shell da página, fontes e metadata
│  ├─ page.tsx                        # rota única, monta o <Generator />
│  └─ globals.css                     # Tailwind 4 + tokens de tema
├─ components/
│  ├─ Generator.tsx                   # estado do gerador e orquestração preview/export
│  ├─ Controls.tsx                    # modo, hue, suavização, presets e dimensões
│  ├─ ColorGrid.tsx                   # os 9 seletores de cor do modo customizado
│  └─ Preview.tsx                     # o <canvas> visível
├─ lib/
│  ├─ core/                           # núcleo numérico, JS puro (sem React, sem DOM)
│  │  ├─ tps.js                       # monta o sistema (n+3)² e avalia o TPS
│  │  ├─ gauss.js                     # eliminação de Gauss com pivoteamento parcial
│  │  ├─ palette.js                   # grade 3x3 e paleta harmônica
│  │  ├─ colorsys.js                  # port do colorsys.hls_to_rgb do Python
│  │  ├─ shaders.js                   # fontes GLSL do vertex e do fragment shader
│  │  ├─ renderer-gl.js               # contexto WebGL2, preview e export ladrilhado
│  │  ├─ renderer-cpu.js              # fallback em CPU, sem WebGL2
│  │  └─ *.d.ts                       # tipos em sidecar, mantendo os .js livres de TS
│  ├─ state.ts                        # forma do estado, valores padrão e limites
│  ├─ permalink.ts                    # estado ↔ fragmento (#) da URL
│  ├─ useHashState.ts                 # estado do gerador sincronizado com o hash
│  └─ useRenderer.ts                  # ciclo de vida do renderer dentro do React
├─ public/                            # assets estáticos
├─ next.config.ts                     # output: "export" + basePath só em produção
├─ eslint.config.mjs                  # flat config do eslint-config-next
├─ postcss.config.mjs                 # plugin do Tailwind 4
├─ tsconfig.json                      # strict, alias "@/*"
├─ package.json                       # dependências e scripts
├─ .gitignore                         # ignora node_modules/, .next/ e out/
└─ README.md
```

---

## ▶️ Como rodar

### 1) Instalar as dependências
```bash
npm install
```

> Em ambiente de CI, prefira `npm ci` — respeita o `package-lock.json` à risca.

### 2) Subir o servidor de desenvolvimento
```bash
npm run dev
```
Abra <http://localhost:3000>. O `basePath` não entra no `next dev`, então em desenvolvimento o app serve na raiz.

### 3) Usar o gerador
1. **Modo Aleatório** → um slider de tonalidade base gera os 9 pontos com deslocamentos fixos de matiz, saturação e luminosidade — é o que mantém a paleta harmônica.
2. **Modo Customizado** → define as 9 cores da grade 3×3 uma a uma, com controle total.
3. **Suavização** → o λ da interpolação. `0` faz a superfície passar exatamente pelas cores escolhidas; valores maiores suavizam as transições.
4. **Dimensões** → escolha um preset (Full HD, QHD, 4K, 8K, Ultrawide, Celular) ou digite largura e altura, até `15360` px por lado.
5. **Baixar PNG** → renderiza em resolução cheia e salva como `wallpaper_<largura>x<altura>_<tag>.png`.

> A URL guarda o estado no hash a cada mudança (via `history.replaceState`, sem empilhar histórico). Copiar a barra de endereços é o suficiente para compartilhar um wallpaper.

### 4) Build e lint
```bash
npm run build        # gera o site estático em out/
npm run lint         # eslint
```

---

## 🧪 Como a imagem é gerada

O sistema resolvido é o mesmo do `scipy.interpolate.RBFInterpolator(kernel="thin_plate_spline", degree=1)`:

```
| K + λI   P | | w |   | d |
|            | |   | = |   |
|    Pᵀ    0 | | c |   | 0 |
```

com `K[i][j] = φ(‖pᵢ-pⱼ‖²)`, `λ = smoothing` e `P = [1, x, y]`. São 9 pontos de controle, logo uma matriz 12×12, resolvida em JS por eliminação de Gauss com **pivoteamento parcial** — obrigatório, já que o bloco inferior-direito é nulo e a eliminação sem troca de linhas encontraria pivô zero.

- **Preview** — o lado maior é limitado a `1280` px e redesenhado a cada mudança de estado, dentro de um `requestAnimationFrame`. É isso que mantém o arraste de cor fluido mesmo com 8K configurado.
- **Export** — só roda no clique, em resolução cheia, fora de tela. Quando as dimensões passam do limite da GPU (`min(MAX_TEXTURE_SIZE, MAX_RENDERBUFFER_SIZE)`), a imagem é **ladrilhada** em blocos de até 2048².
- **Dithering** — ruído sub-LSB aplicado no shader, que elimina o *banding* visível quando um gradiente 4K é quantizado para 8 bits por canal.
- **Fallback em CPU** — sem WebGL2, `renderer-cpu.js` avalia o mesmo TPS pixel a pixel e o app avisa na barra de status.

A equivalência numérica com a implementação de referência em numpy/scipy foi verificada: `max|diff| ≈ 1e-13`. Os detalhes que a sustentam estão comentados no código — a ordem de multiplicação do `linspace`, o truncamento (e não arredondamento) do `astype(np.uint8)`, o módulo não-negativo do `hls_to_rgb` e a troca intencional de argumentos `(h, s, l)` → `(h, l, s)`.

---

## 📦 Saídas principais

- `out/` — **(gerado)** o site estático completo, pronto para publicar.
- `wallpaper_<largura>x<altura>_h<hue>.png` — **(baixado)** wallpaper do modo aleatório.
- `wallpaper_<largura>x<altura>_custom.png` — **(baixado)** wallpaper do modo customizado.
- `#mode=…&sm=…&w=…&h=…&hue=…` — o permalink no hash da URL. No modo customizado, `c=` traz as 9 cores.

---

## 🚀 Deploy

O workflow em `.github/workflows/deploy.yml` builda o app e publica no **GitHub Pages** a cada push na `main`.

> Antes do primeiro deploy, é preciso ir em **Settings → Pages** e trocar a fonte para **"GitHub Actions"**. Sem isso o job de deploy falha — o build passa normal.

O `basePath` do `next.config.ts` só é aplicado quando `NODE_ENV === "production"`, de modo que o `next dev` continua servindo na raiz enquanto o site publicado vive num subcaminho.

---

## 📋 Decisões do projeto

- **Sem backend.** O solve 12×12 é barato e a avaliação por pixel é trabalho de GPU. Rodar tudo no cliente é o que permite publicar como site estático e ter preview ao vivo.
- **`lib/core/` é JS puro, sem framework.** Só a matemática — sem React, sem DOM — para poder ser lida e testada isolada do resto. Os tipos ficam em sidecars `.d.ts`, o que mantém esses `.js` livres de sintaxe de TypeScript.
- **Preview e export são renderizações distintas.** Compartilham o shader, mas não a resolução nem o gatilho: um segue o estado, o outro só o clique.
- **Estado num `useState`, não num store.** O gerador tem uma tela e um estado; a versão anterior tinha um store manual (`getState`/`setState`/`subscribe`) que não se pagava aqui.
- **O estado inicial é determinístico.** O sorteio da tonalidade acontece no efeito de mount, e não no módulo: um valor aleatório no estado inicial divergiria entre o HTML pré-renderizado e o cliente, quebrando a hidratação.
- **O renderer sai por `ref`, não por `state`.** Quem desenha só precisa dele no momento da chamada; guardá-lo em estado faria cada draw disputar com um re-render.

---

## ✒️ Autor

Desenvolvido por **joselfaria**.
