/**
 * Port do colorsys.hls_to_rgb do Python. Três coisas aqui parecem erro e não
 * são: o mod1() existe porque o % do JS herda o sinal do dividendo e o do
 * Python herda o do divisor; o hlsToRgb recebe (h, l, s) mas o hslToRgb255
 * recebe (h, s, l) e inverte na hora de repassar, como fazia o gerador
 * original; e o Math.trunc faz o papel do int() do Python. Mexer em qualquer
 * uma delas muda as cores.
 */

const ONE_THIRD = 1.0 / 3.0;
const ONE_SIXTH = 1.0 / 6.0;
const TWO_THIRD = 2.0 / 3.0;

function mod1(x) {
  return ((x % 1) + 1) % 1;
}

function _v(m1, m2, hue) {
  hue = mod1(hue);
  if (hue < ONE_SIXTH) return m1 + (m2 - m1) * hue * 6.0;
  if (hue < 0.5) return m2;
  if (hue < TWO_THIRD) return m1 + (m2 - m1) * (TWO_THIRD - hue) * 6.0;
  return m1;
}

function hlsToRgb(h, l, s) {
  if (s === 0.0) return [l, l, l];
  const m2 = l <= 0.5 ? l * (1.0 + s) : l + s - l * s;
  const m1 = 2.0 * l - m2;
  return [_v(m1, m2, h + ONE_THIRD), _v(m1, m2, h), _v(m1, m2, h - ONE_THIRD)];
}

export function hslToRgb255(h, s, l) {
  const [r, g, b] = hlsToRgb(mod1(h), l, s);
  return [Math.trunc(r * 255), Math.trunc(g * 255), Math.trunc(b * 255)];
}
