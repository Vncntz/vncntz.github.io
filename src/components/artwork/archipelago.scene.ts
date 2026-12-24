import { seededRandom } from '../../lib/random'

/*
 * A small top-down pixel island. It is night everywhere except inside a moving
 * circle of daylight, which is where the god of the game is looking.
 */

export const WIDTH = 256
export const HEIGHT = 144

type Rgb = readonly [number, number, number]

const hex = (value: string): Rgb => {
  const n = Number.parseInt(value, 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

const colour = {
  deep: hex('1a6c9c'),
  mid: hex('2486b1'),
  shallow: hex('49b3c3'),
  lagoon: hex('7fd0cd'),
  foam: hex('e4f6ee'),
  wetSand: hex('d3b578'),
  sand: hex('efdca6'),
  grass: hex('7db04b'),
  grassDark: hex('699d42'),
  grassLight: hex('9ac75e'),
  jungle: hex('3b7a3a'),
  jungleDark: hex('2b6034'),
  jungleLight: hex('5b9f49'),
  rock: hex('8d7c6c'),
  rockLight: hex('c9b79f'),
  rockDark: hex('655850'),
  ember: hex('f0713c'),
  paddy: hex('9ad3cf'),
  rice: hex('b1d65f'),
  bund: hex('86a24a'),
  path: hex('d8bd86'),
} satisfies Record<string, Rgb>

/** Sprite pixels: one letter per colour, a dot is transparent. */
const ink: Record<string, Rgb> = {
  r: hex('c9984e'), // thatch
  R: hex('e3b968'), // thatch, lit side
  d: hex('8a5f33'), // thatch, shaded
  w: hex('a9763f'), // wall
  W: hex('5d3d25'), // post
  o: hex('ffc766'), // window
  k: hex('b83a32'), // red cloth
  g: hex('3b7a3a'),
  G: hex('6fb04f'),
  h: hex('2b6034'),
  t: hex('7a5534'),
  s: hex('c98d62'), // skin
  b: hex('6b4527'), // hull
  B: hex('93653a'),
  y: hex('f4c546'),
  u: hex('2f6fb5'),
  c: hex('f6f1e3'),
}

const hut = ['....RR....', '...RRrr...', '..RRRrrd..', '.RRRrrrrd.', 'RRRrrrrddd', '.wwowwoww.', '.wwwwwwww.', '.W..WW..W.']
const longhouse = [
  '......kRRRRRRk......',
  '....RRRRRRrrrrrr....',
  '..RRRRRRRrrrrrrrdd..',
  'RRRRRRRrrrrrrrrrdddd',
  '.kkkkkkkkkkkkkkkkkk.',
  '.wwowwowwWWwwowwoww.',
  '.wwwwwwwwWWwwwwwwww.',
  '.W...W...WW...W...W.',
]
const palm = ['.GG.GG.', 'GgGGGgG', 'G.gGg.G', '..tG...', '...t...', '...tt..']
const tree = ['..GGG..', '.GGgGg.', 'GGggggh', 'Gggghgh', '.gghhh.', '...t...']
const balete = [
  '.....GGGGGG.....',
  '...GGGGgGGggg...',
  '..GGGgGGGgggggh.',
  '.GGgGGGgGgggghhh',
  'GGGGgGGgggggghhh',
  'GGgGgggggghgghhh',
  '.Gggggghghhhhhhh',
  '..gggttgthhtthh.',
  '....t.tttt.t....',
  '....t.tttt.t....',
  '...tt.tttt.tt...',
]
const vinta = ['....y...', '...yk...', '..ykuc..', '.ykucyk.', 'ykucykuc', '....t...', 'bBBBBBBb', '.bbbbbb.']
const villager = ['s', 'k']
const villagerBlue = ['s', 'u']

interface Sprite {
  x: number
  y: number
  art: string[]
}

const smooth = (t: number) => t * t * (3 - 2 * t)

function valueNoise(seed: number) {
  const random = seededRandom(seed)
  const size = 64
  const grid = Float32Array.from({ length: size * size }, () => random())
  const at = (x: number, y: number) => grid[(y & (size - 1)) * size + (x & (size - 1))]!
  const sample = (x: number, y: number) => {
    const x0 = Math.floor(x)
    const y0 = Math.floor(y)
    const fx = smooth(x - x0)
    const fy = smooth(y - y0)
    const top = at(x0, y0) + (at(x0 + 1, y0) - at(x0, y0)) * fx
    const bottom = at(x0, y0 + 1) + (at(x0 + 1, y0 + 1) - at(x0, y0 + 1)) * fx
    return top + (bottom - top) * fy
  }
  return (x: number, y: number) =>
    sample(x, y) * 0.55 + sample(x * 2.1, y * 2.1) * 0.28 + sample(x * 4.3, y * 4.3) * 0.17
}

// Ordered dithering, so every soft edge stays pixel art.
const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((n) => (n + 0.5) / 16)
const dither = (x: number, y: number) => bayer[(y & 3) * 4 + (x & 3)]!

export interface Scene {
  /** Paints one frame. Light position is in scene pixels. */
  paint: (image: ImageData, seconds: number, lightX: number, lightY: number) => void
}

export function createScene(): Scene {
  const noise = valueNoise(11)
  const grain = valueNoise(5)
  const land = new Float32Array(WIDTH * HEIGHT)
  const base = new Uint8Array(WIDTH * HEIGHT * 3)
  const water = new Uint8Array(WIDTH * HEIGHT)
  const windows: number[] = []

  const islands = [
    { x: 124, y: 76, rx: 88, ry: 53 },
    { x: 233, y: 112, rx: 30, ry: 20 },
    { x: 28, y: 24, rx: 27, ry: 16 },
    { x: 226, y: 22, rx: 17, ry: 10 },
  ]
  const volcano = { x: 178, y: 50, r: 25 }
  const terraces = { x: 142, y: 48, rx: 20, ry: 13 }
  const clearing = { x: 116, y: 84, rx: 36, ry: 17 }
  const inside = (x: number, y: number, e: { x: number; y: number; rx: number; ry: number }) =>
    ((x - e.x) / e.rx) ** 2 + ((y - e.y) / e.ry) ** 2

  const put = (x: number, y: number, c: Rgb) => {
    if (x < 0 || y < 0 || x >= WIDTH || y >= HEIGHT) return
    const i = (y * WIDTH + x) * 3
    base[i] = c[0]
    base[i + 1] = c[1]
    base[i + 2] = c[2]
  }

  // Terrain.
  for (let y = 0; y < HEIGHT; y++) {
    for (let x = 0; x < WIDTH; x++) {
      const i = y * WIDTH + x
      let height = 0
      for (const island of islands) height = Math.max(height, 1 - inside(x, y, island))
      const rough = noise(x / 17, y / 17)
      const level = height * 0.9 + (rough - 0.5) * 0.62 + 0.1
      land[i] = level

      const fine = grain(x / 3.2, y / 3.2)
      const d = dither(x, y)
      let c: Rgb
      if (level < 0.06 + d * 0.05) c = colour.deep
      else if (level < 0.17 + d * 0.05) c = colour.mid
      else if (level < 0.255 + d * 0.03) c = colour.shallow
      else if (level < 0.3) c = colour.lagoon
      else if (level < 0.325) c = colour.wetSand
      else if (level < 0.4) c = colour.sand
      else {
        c = fine > 0.6 ? colour.grassLight : fine < 0.4 ? colour.grassDark : colour.grass
        const canopy = noise(x / 9 + 40, y / 9 + 12)
        if (inside(x, y, clearing) > 1.05 && canopy + level * 0.22 > 0.62) {
          c = fine > 0.58 ? colour.jungleLight : fine < 0.44 ? colour.jungleDark : colour.jungle
        }
      }
      water[i] = level < 0.3 ? 1 : 0

      const terrace = inside(x, y, terraces)
      if (terrace < 1 && level > 0.42) {
        const step = (terrace * 6 + noise(x / 12, y / 12) * 1.6) % 1
        c = step < 0.2 ? colour.bund : step < 0.6 ? colour.rice : colour.paddy
      }

      const fromPeak = Math.hypot(x - volcano.x, (y - volcano.y) * 1.25) / volcano.r
      if (fromPeak < 0.82 + rough * 0.4) {
        water[i] = 0
        const side = (x - volcano.x) * 0.7 + (y - volcano.y) * 0.7 + (fine - 0.5) * 9
        c = side < -4 ? colour.rockLight : side > 5 ? colour.rockDark : colour.rock
        if (fromPeak > 0.66 + d * 0.3) c = side < 0 ? colour.jungle : colour.jungleDark
        if (fromPeak < 0.16) c = colour.ember
        else if (fromPeak < 0.25) c = colour.rockDark
      }
      put(x, y, c)
    }
  }

  // Paths between the houses.
  const walk = (ax: number, ay: number, bx: number, by: number) => {
    const steps = Math.ceil(Math.hypot(bx - ax, by - ay))
    for (let s = 0; s <= steps; s++) {
      const x = Math.round(ax + ((bx - ax) * s) / steps)
      const y = Math.round(ay + ((by - ay) * s) / steps + Math.sin(s / 5) * 1.2)
      put(x, y, colour.path)
      if (dither(x, y) > 0.3) put(x, y + 1, colour.path)
    }
  }
  walk(90, 88, 146, 86)
  walk(116, 78, 116, 116)
  walk(116, 88, 140, 62)
  walk(100, 74, 116, 86)

  const stamp = (art: string[], left: number, top: number, shadow = true) => {
    if (shadow) {
      const width = art[0]!.length
      for (let x = 1; x < width; x++) {
        const i = ((top + art.length) * WIDTH + left + x) * 3
        for (let k = 0; k < 3; k++) base[i + k] = (base[i + k] ?? 0) * 0.72
      }
    }
    art.forEach((row, dy) =>
      [...row].forEach((letter, dx) => {
        const c = ink[letter]
        if (!c) return
        put(left + dx, top + dy, c)
        water[(top + dy) * WIDTH + left + dx] = 0
        if (letter === 'o') windows.push((top + dy) * WIDTH + left + dx)
      }),
    )
  }

  const landmarks: Sprite[] = [
    { x: 106, y: 70, art: longhouse },
    { x: 88, y: 78, art: hut },
    { x: 132, y: 76, art: hut },
    { x: 96, y: 92, art: hut },
    { x: 122, y: 92, art: hut },
    { x: 142, y: 88, art: hut },
    { x: 80, y: 94, art: hut },
    { x: 60, y: 58, art: balete },
    { x: 228, y: 108, art: hut },
  ]
  const taken = (x: number, y: number) =>
    landmarks.some((s) => x > s.x - 7 && x < s.x + s.art[0]!.length + 2 && y > s.y - 6 && y < s.y + s.art.length + 2)

  const random = seededRandom(3)
  const plants: Sprite[] = []
  for (let n = 0; n < 900; n++) {
    const x = Math.floor(random() * (WIDTH - 10)) + 1
    const y = Math.floor(random() * (HEIGHT - 12)) + 1
    const foot = land[(y + 5) * WIDTH + x + 3]!
    if (taken(x, y) || inside(x + 3, y + 5, terraces) < 1.2 || Math.hypot(x + 3 - volcano.x, y + 5 - volcano.y) < 23) continue
    if (plants.some((p) => Math.abs(p.x - x) < 6 && Math.abs(p.y - y) < 4)) continue
    if (foot > 0.335 && foot < 0.43 && random() < 0.5) plants.push({ x, y, art: palm })
    else if (foot > 0.46 && inside(x + 3, y + 5, clearing) > 1.15) plants.push({ x, y, art: tree })
  }
  for (const s of [...landmarks, ...plants].sort((a, b) => a.y + a.art.length - b.y - b.art.length)) stamp(s.art, s.x, s.y)

  const villagers = Array.from({ length: 11 }, (_, n) => ({
    x: 92 + random() * 52,
    y: 84 + random() * 16,
    pace: 0.25 + random() * 0.35,
    phase: random() * 6.28,
    art: n % 3 ? villager : villagerBlue,
  }))
  const wisps = Array.from({ length: 9 }, () => ({ phase: random() * 6.28, reach: 5 + random() * 9, pace: 0.4 + random() * 0.5 }))

  const paint: Scene['paint'] = (image, seconds, lightX, lightY) => {
    const out = image.data
    const radius = 39
    const turn = seconds * 0.22

    /** 1 in daylight, 0.5 on the dusk rim, 0 at night. */
    const daylight = (x: number, y: number) => {
      const distance = Math.hypot(x - lightX, (y - lightY) * 1.06)
      const d = dither(x, y) * 9
      if (distance + d < radius) return 1
      return distance + d < radius + 8 ? 0.5 : 0
    }

    const write = (x: number, y: number, r: number, g: number, b: number, day: number) => {
      if (x < 0 || y < 0 || x >= WIDTH || y >= HEIGHT) return
      const o = (y * WIDTH + x) * 4
      if (day === 1) {
        out[o] = r * 1.04
        out[o + 1] = g * 1.02
        out[o + 2] = b * 0.96
      } else if (day === 0.5) {
        out[o] = r * 0.72 + 34
        out[o + 1] = g * 0.52 + 18
        out[o + 2] = b * 0.5 + 34
      } else {
        out[o] = r * 0.24 + 9
        out[o + 1] = g * 0.31 + 12
        out[o + 2] = b * 0.45 + 34
      }
      out[o + 3] = 255
    }

    const glow = (x: number, y: number, c: Rgb, strength: number) => {
      if (x < 0 || y < 0 || x >= WIDTH || y >= HEIGHT) return
      const o = (y * WIDTH + x) * 4
      for (let k = 0; k < 3; k++) out[o + k] = out[o + k]! + (c[k as 0 | 1 | 2] - out[o + k]!) * strength
    }

    for (let y = 0; y < HEIGHT; y++) {
      for (let x = 0; x < WIDTH; x++) {
        const i = y * WIDTH + x
        let r = base[i * 3]!
        let g = base[i * 3 + 1]!
        let b = base[i * 3 + 2]!
        if (water[i]) {
          const level = land[i]!
          const swell = Math.sin(x * 0.21 + y * 0.83 + seconds * 0.9 + level * 22)
          const drift = Math.sin(x * 0.07 - seconds * 0.5 + y * 0.31)
          if (level > 0.27 + Math.sin(seconds * 1.1 + x * 0.09) * 0.014) [r, g, b] = colour.foam
          else if (swell > 0.93 && drift > -0.1) {
            r += 46
            g += 42
            b += 32
          }
        }
        write(x, y, r, g, b, daylight(x, y))
      }
    }

    const move = (art: string[], x: number, y: number, flip = false) =>
      art.forEach((row, dy) =>
        [...row].forEach((letter, dx) => {
          const c = ink[letter]
          const px = Math.round(x) + (flip ? row.length - 1 - dx : dx)
          const py = Math.round(y) + dy
          if (c) write(px, py, c[0], c[1], c[2], daylight(px, py))
        }),
      )

    for (const v of villagers) {
      const t = seconds * v.pace + v.phase
      move(v.art, v.x + Math.sin(t) * 9, v.y + Math.sin(t * 0.7) * 3)
    }
    move(vinta, 22 + ((seconds * 2.6 + 150) % 230) - 8, 124 + Math.sin(seconds) * 0.7)
    move(vinta, 214 - ((seconds * 1.9) % 60), 58 + Math.sin(seconds * 0.9) * 0.7, true)

    // Fires and spirits show only where it is dark.
    for (const i of windows) {
      const x = i % WIDTH
      const y = Math.floor(i / WIDTH)
      if (daylight(x, y) === 1) continue
      glow(x, y, [255, 206, 112], 1)
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, 1], [0, 2], [0, -1]] as const) glow(x + dx, y + dy, [255, 160, 70], 0.38)
    }
    for (let y = -4; y <= 4; y++) {
      for (let x = -4; x <= 4; x++) {
        const reach = Math.hypot(x, y)
        const flicker = 4.2 + Math.sin(seconds * 3) * 0.4
        if (reach < flicker && !daylight(volcano.x + x, volcano.y + y)) {
          glow(volcano.x + x, volcano.y + y, [255, 112, 52], reach < 2.4 ? 0.95 : 0.4)
        }
      }
    }
    for (const w of wisps) {
      const x = Math.round(68 + Math.cos(seconds * w.pace + w.phase) * w.reach)
      const y = Math.round(63 + Math.sin(seconds * w.pace * 1.4 + w.phase * 2) * w.reach * 0.55)
      if (daylight(x, y) === 1) continue
      glow(x, y, [190, 255, 236], 1)
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, 1], [0, -1]] as const) glow(x + dx, y + dy, [96, 214, 214], 0.45)
    }

    // Eight rays around the light, as on the Philippine sun.
    for (let ray = 0; ray < 8; ray++) {
      const angle = turn + (ray * Math.PI) / 4
      for (let step = 0; step < 6; step++) {
        const reach = radius + 6 + step
        const x = Math.round(lightX + Math.cos(angle) * reach)
        const y = Math.round(lightY + (Math.sin(angle) * reach) / 1.06)
        glow(x, y, [255, 226, 150], 0.95 - step * 0.09)
      }
    }
  }

  return { paint }
}
