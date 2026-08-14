/**
 * Renderer WebGL2. Só a parte imperativa: contexto, programa, VAO e as duas
 * saídas. A matemática está em shaders.js.
 *
 * O createRenderer devolve null quando não tem WebGL2, e aí quem chamou usa o
 * renderer de CPU. O preserveDrawingBuffer é para o canvas.toBlob funcionar
 * depois do draw. As uniforms são float32, mas o solve continua em float64.
 *
 * O renderToPixels quebra a imagem em ladrilhos de MAX_TILE (2048² × 4 bytes
 * = 16 MB) ou do tamanho que a GPU aguentar. Repare que ele não inverte as
 * linhas: com uFlipY = 0 a linha de baixo do framebuffer já é a linha 0 da
 * imagem, que é a primeira que o readPixels devolve. Inverter aqui também é
 * um erro fácil de cometer.
 */

import { VERT_SRC, FRAG_SRC } from "./shaders.js";

const MAX_TILE = 2048;

function compile(gl, type, src) {
  const sh = gl.createShader(type);
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(sh);
    gl.deleteShader(sh);
    throw new Error(`falha ao compilar shader: ${log}`);
  }
  return sh;
}

function link(gl) {
  const vs = compile(gl, gl.VERTEX_SHADER, VERT_SRC);
  const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    const log = gl.getProgramInfoLog(prog);
    gl.deleteProgram(prog);
    throw new Error(`falha ao linkar programa: ${log}`);
  }
  return prog;
}

export function createRenderer(canvas) {
  const gl = canvas.getContext("webgl2", {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    preserveDrawingBuffer: true,
  });
  if (!gl) return null;

  const prog = link(gl);
  gl.useProgram(prog);

  const loc = {};
  for (const name of ["uRes", "uOffset", "uFlipY", "uDither", "uPts", "uW", "uPoly"]) {
    loc[name] = gl.getUniformLocation(prog, name);
  }

  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.pixelStorei(gl.PACK_ALIGNMENT, 1);

  const maxSize = Math.min(
    gl.getParameter(gl.MAX_TEXTURE_SIZE),
    gl.getParameter(gl.MAX_RENDERBUFFER_SIZE),
  );
  const tileSize = Math.min(maxSize, MAX_TILE);

  let dither = 1.0;

  function setModel(model) {
    gl.uniform2fv(loc.uPts, Float32Array.from(model.xy));
    gl.uniform3fv(loc.uW, Float32Array.from(model.weights));
    gl.uniform3fv(loc.uPoly, Float32Array.from(model.poly));
  }

  function drawToCanvas(model, width, height) {
    canvas.width = width;
    canvas.height = height;

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, width, height);
    gl.useProgram(prog);
    gl.bindVertexArray(vao);

    setModel(model);
    gl.uniform2f(loc.uRes, width, height);
    gl.uniform2f(loc.uOffset, 0, 0);
    gl.uniform1f(loc.uFlipY, 1);
    gl.uniform1f(loc.uDither, dither);

    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function renderToPixels(model, width, height) {
    const out = new Uint8Array(width * height * 4);

    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, tileSize, tileSize);

    const fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);

    const status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
    if (status !== gl.FRAMEBUFFER_COMPLETE) {
      gl.deleteFramebuffer(fbo);
      gl.deleteTexture(tex);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      throw new Error(`framebuffer incompleto: 0x${status.toString(16)}`);
    }

    gl.useProgram(prog);
    gl.bindVertexArray(vao);
    setModel(model);
    gl.uniform2f(loc.uRes, width, height);
    gl.uniform1f(loc.uFlipY, 0);
    gl.uniform1f(loc.uDither, dither);

    const tile = new Uint8Array(tileSize * tileSize * 4);

    for (let y0 = 0; y0 < height; y0 += tileSize) {
      const th = Math.min(tileSize, height - y0);
      for (let x0 = 0; x0 < width; x0 += tileSize) {
        const tw = Math.min(tileSize, width - x0);

        gl.viewport(0, 0, tw, th);
        gl.uniform2f(loc.uOffset, x0, y0);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.readPixels(0, 0, tw, th, gl.RGBA, gl.UNSIGNED_BYTE, tile);

        for (let r = 0; r < th; r++) {
          const src = r * tw * 4;
          const dst = ((y0 + r) * width + x0) * 4;
          out.set(tile.subarray(src, src + tw * 4), dst);
        }
      }
    }

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.deleteFramebuffer(fbo);
    gl.deleteTexture(tex);
    return out;
  }

  return {
    gl,
    maxSize,
    tileSize,
    drawToCanvas,
    renderToPixels,
    setDither(on) {
      dither = on ? 1.0 : 0.0;
    },
    dispose() {
      gl.deleteProgram(prog);
      gl.deleteVertexArray(vao);
    },
  };
}
