/**
 * Fontes GLSL. O vertex monta um triângulo que cobre a tela a partir do
 * gl_VertexID, sem buffer de vértices. O fragment avalia o TPS de tps.js por
 * pixel. O uRes é a imagem toda, não o ladrilho; o uOffset é o canto do
 * ladrilho dentro dela; o uFlipY vale 1.0 no canvas e 0.0 no export.
 *
 * O que não pode mudar no main(), sob pena de sair diferente do numpy:
 *
 * - o uv usa extremos inclusivos, como np.linspace(0,1,N). Com o
 *   gl_FragCoord.xy / uRes de sempre a imagem sai meio pixel deslocada.
 * - o mix() inverte Y porque a linha 0 do numpy é o topo.
 * - os dois ifs cobrem o caso de 1px, onde linspace(0,1,1) == [0.0].
 * - o teste em r² segura o 0·(-Infinity) = NaN nos pontos de controle.
 *
 * O dither no fim soma ruído sub-LSB de PDF triangular, contra o banding da
 * quantização em 8 bits.
 */

const N_POINTS = 9;

export const VERT_SRC = `#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

export const FRAG_SRC = `#version 300 es
precision highp float;

const int N = ${N_POINTS};

uniform vec2  uRes;
uniform vec2  uOffset;
uniform float uFlipY;
uniform float uDither;
uniform vec2  uPts[N];
uniform vec3  uW[N];
uniform vec3  uPoly[3];

out vec4 fragColor;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

void main() {
  vec2 pix = gl_FragCoord.xy + uOffset;

  vec2 denom = max(uRes - 1.0, vec2(1.0));
  vec2 uv = (pix - 0.5) / denom;

  uv.y = mix(uv.y, 1.0 - uv.y, uFlipY);

  if (uRes.x < 1.5) uv.x = 0.0;
  if (uRes.y < 1.5) uv.y = 0.0;

  vec3 c = uPoly[0] + uPoly[1] * uv.x + uPoly[2] * uv.y;

  for (int i = 0; i < N; i++) {
    vec2  d  = uv - uPts[i];
    float r2 = dot(d, d);
    c += uW[i] * (r2 > 1e-20 ? 0.5 * r2 * log(r2) : 0.0);
  }

  float n = hash12(pix) - hash12(pix + 17.0);
  c += uDither * n * 0.5;

  fragColor = vec4(c / 255.0, 1.0);
}`;
