// Relatório de cores (regras, seção 11, itens 7 e 8): contraste WCAG das peças sobre o
// ladrilho e distância entre cores com daltonismo simulado (matrizes de Machado, Oliveira e
// Fernandes, 2009, severidade 1,0; distância CIEDE2000). Uso: node scripts/color-report.mjs
const TILE = '#2F4150'
const BG = '#1E2A33'
const CREAM = '#F4EBDD'
const HUES = { Vermelho: '#D9776F', Azul: '#7FA6E0', Amarelo: '#E6C86B', Verde: '#9ED6A8' }
const TEAMS = { Ameixa: '#A78BFA', Marfim: '#EFE6D2', Grafite: '#141B21' }

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
const toLin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
const toSrgb = (c) => {
  const v = Math.min(1, Math.max(0, c))
  return v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055
}
const lum = (rgb) => {
  const [r, g, b] = rgb.map(toLin)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const contrast = (a, b) => {
  const [x, y] = [lum(hex(a)), lum(hex(b))].sort((p, q) => q - p)
  return (x + 0.05) / (y + 0.05)
}

const MATRICES = {
  Protanopia: [
    [0.152286, 1.052583, -0.204868],
    [0.114503, 0.786281, 0.099216],
    [-0.003882, -0.048116, 1.051998],
  ],
  Deuteranopia: [
    [0.367322, 0.860646, -0.227968],
    [0.280085, 0.672501, 0.047413],
    [-0.01182, 0.04294, 0.968881],
  ],
  Tritanopia: [
    [1.255528, -0.076749, -0.178779],
    [-0.078411, 0.930809, 0.147602],
    [0.004733, 0.691367, 0.3039],
  ],
}
const simulate = (h, m) => {
  const lin = hex(h).map(toLin)
  return m.map((row) => toSrgb(row[0] * lin[0] + row[1] * lin[1] + row[2] * lin[2]))
}

// sRGB → Lab (D65)
const toLab = (rgb) => {
  const [r, g, b] = rgb.map(toLin)
  const x = (0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047
  const y = 0.2126 * r + 0.7152 * g + 0.0722 * b
  const z = (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883
  const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116)
  return [116 * f(y) - 16, 500 * (f(x) - f(y)), 200 * (f(y) - f(z))]
}
// CIEDE2000
function de2000([L1, a1, b1], [L2, a2, b2]) {
  const rad = Math.PI / 180
  const C1 = Math.hypot(a1, b1),
    C2 = Math.hypot(a2, b2)
  const Cm = (C1 + C2) / 2
  const G = 0.5 * (1 - Math.sqrt(Cm ** 7 / (Cm ** 7 + 25 ** 7)))
  const a1p = (1 + G) * a1,
    a2p = (1 + G) * a2
  const C1p = Math.hypot(a1p, b1),
    C2p = Math.hypot(a2p, b2)
  const h = (a, b) => {
    const v = Math.atan2(b, a) / rad
    return v < 0 ? v + 360 : v
  }
  const h1p = h(a1p, b1),
    h2p = h(a2p, b2)
  const dLp = L2 - L1,
    dCp = C2p - C1p
  let dhp = h2p - h1p
  if (C1p * C2p === 0) dhp = 0
  else if (dhp > 180) dhp -= 360
  else if (dhp < -180) dhp += 360
  const dHp = 2 * Math.sqrt(C1p * C2p) * Math.sin((dhp / 2) * rad)
  const Lm = (L1 + L2) / 2,
    Cmp = (C1p + C2p) / 2
  let hm = h1p + h2p
  if (C1p * C2p !== 0)
    hm =
      Math.abs(h1p - h2p) > 180 ? (h1p + h2p + (h1p + h2p < 360 ? 360 : -360)) / 2 : (h1p + h2p) / 2
  const T =
    1 -
    0.17 * Math.cos((hm - 30) * rad) +
    0.24 * Math.cos(2 * hm * rad) +
    0.32 * Math.cos((3 * hm + 6) * rad) -
    0.2 * Math.cos((4 * hm - 63) * rad)
  const dTheta = 30 * Math.exp(-(((hm - 275) / 25) ** 2))
  const Rc = 2 * Math.sqrt(Cmp ** 7 / (Cmp ** 7 + 25 ** 7))
  const Sl = 1 + (0.015 * (Lm - 50) ** 2) / Math.sqrt(20 + (Lm - 50) ** 2)
  const Sc = 1 + 0.045 * Cmp,
    Sh = 1 + 0.015 * Cmp * T
  const Rt = -Math.sin(2 * dTheta * rad) * Rc
  return Math.sqrt(
    (dLp / Sl) ** 2 + (dCp / Sc) ** 2 + (dHp / Sh) ** 2 + Rt * (dCp / Sc) * (dHp / Sh),
  )
}

const pairs = (o) => {
  const k = Object.keys(o)
  return k.flatMap((a, i) => k.slice(i + 1).map((b) => [a, b]))
}
const fmt = (n) => n.toFixed(1).replace('.', ',')

console.log('## Contraste sobre o ladrilho (WCAG; peças gráficas pedem 3:1)\n')
console.log('| Cor | Sobre o ladrilho | Sobre o fundo |\n| --- | --- | --- |')
for (const [name, c] of [
  ...Object.entries(HUES),
  ...Object.entries(TEAMS),
  ['Anel creme dos botões', CREAM],
])
  console.log(`| ${name} \`${c}\` | ${fmt(contrast(c, TILE))}:1 | ${fmt(contrast(c, BG))}:1 |`)

for (const [label, set] of [
  ['cores das estampas', HUES],
  ['botões', TEAMS],
]) {
  console.log(
    `\n## Distância entre ${label} (CIEDE2000; abaixo de 10 confunde, abaixo de 5 quase igual)\n`,
  )
  const sims = ['Normal', ...Object.keys(MATRICES)]
  console.log(`| Par | ${sims.join(' | ')} |\n| --- |${sims.map(() => ' --- |').join('')}`)
  for (const [a, b] of pairs(set)) {
    const row = sims.map((s) => {
      const conv = (h) => (s === 'Normal' ? hex(h) : simulate(h, MATRICES[s]))
      const d = de2000(toLab(conv(set[a])), toLab(conv(set[b])))
      return d < 10 ? `**${fmt(d)}**` : fmt(d)
    })
    console.log(`| ${a} × ${b} | ${row.join(' | ')} |`)
  }
}
