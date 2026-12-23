// Original pixel scenery for DevRadar. Run with node scripts/landscape.mjs
import { crc32, deflateSync } from 'node:zlib'
import { writeFileSync } from 'node:fs'

const w = 300,
  h = 100
function uint(n) {
  const b = Buffer.alloc(4)
  b.writeUInt32BE(n)
  return b
}
function chunk(type, data) {
  const block = Buffer.concat([Buffer.from(type), data])
  return Buffer.concat([uint(data.length), block, uint(crc32(block))])
}
function paint(night) {
  let seed = 914
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const pick = (a) => a[Math.floor(rand() * a.length)]
  const pixels = Buffer.alloc(h * (3 * w + 1))
  function put(x, y, c) {
    x = Math.round(x)
    y = Math.round(y)
    if (x >= 0 && y >= 0 && x < w && y < h)
      pixels.writeUIntBE(parseInt(c, 16), 1 + (w * 3 + 1) * y + x * 3, 3)
  }
  function box(x, y, width, height, c) {
    for (let j = 0; j < height; j++) for (let k = 0; k < width; k++) put(x + k, y + j, c)
  }
  function disc(x, y, r, c) {
    for (let i = -r; i <= r; i++)
      for (let j = -r; j <= r; j++) if (i * i + j * j <= r * r + 1) put(x + i, y + j, c)
  }
  function mix(a, b, t) {
    return [0, 2, 4]
      .map((i) =>
        Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  }
  const sky = night ? ['282156', '5f4caa', 'f296bc'] : ['b59afa', 'ebd6ff', 'ffdac4']
  for (let y = 0; y < h; y++)
    box(
      0,
      y,
      w,
      1,
      y < 36 ? mix(sky[0], sky[1], y / 36) : mix(sky[1], sky[2], Math.min((y - 36) / 27, 1)),
    )
  for (let i = 0; i < (night ? 110 : 36); i++) {
    const x = rand() * w,
      y = rand() * 48
    put(x, y, 'ffffff')
    if (i % 8 === 0) {
      box(x - 1, y, 3, 1, 'ffffff')
      box(x, y - 2, 1, 5, 'ffffff')
    }
  }
  const cloud = night ? '8e77ce' : 'fff2fb',
    shade = night ? '7461ba' : 'f8e4f9'
  for (const [x, y, l] of [
    [103, 19, 23],
    [219, 26, 16],
    [130, 38, 15],
    [280, 39, 31],
    [63, 28, 20],
    [172, 11, 9],
    [161, 46, 13],
    [214, 43, 5],
    [121, 25, 6],
  ]) {
    for (let i = 0; i < l; i++) {
      let n = (rand() - 0.5) * l * 1.7
      box(
        x + n,
        y - (l - Math.abs(n)) * rand() * 0.46,
        3 + rand() * 6,
        (l - Math.abs(n)) * 0.47,
        cloud,
      )
    }
    box(x - l, y, 2 * l + 7, 2, cloud)
    box(x - l + 6, y + 2, l * 2, 1, shade)
    box(x - l - 8, y + 1, l, 1, cloud)
  }
  const sun = 182
  disc(sun, 42, 15, night ? 'b299e6' : 'ffe6df')
  disc(sun, 42, 13, night ? 'fffaff' : 'fffef3')
  box(157, 48, 19, 1, cloud)
  box(192, 45, 15, 1, cloud)
  function birds(x, y) {
    for (const [dx, dy] of [
      [0, 0],
      [1, 0],
      [2, 1],
      [3, 2],
      [4, 1],
      [5, 0],
      [6, 0],
    ])
      put(x + dx, y + dy, '59448e')
  }
  birds(147, 29)
  birds(158, 24)
  birds(136, 32)
  function ridge(points, base, shadow, rough) {
    let edge = []
    for (let j = 1; j < points.length; j++) {
      const [x1, y1] = points[j - 1],
        [x2, y2] = points[j]
      let d = 0
      for (let i = x1; i < x2; i++) {
        d = d * 0.74 + (rand() - 0.5) * rough
        let y = Math.round(y1 + ((y2 - y1) * (i - x1)) / (x2 - x1) + d)
        edge[i] = y
        box(i, y, 1, h - y, base)
        if (y2 < y1 === i < sun) box(i, y + rand() * 2, 1, h - y, shadow)
      }
    }
    return edge
  }
  const tones = night
    ? ['9a77cb', '8664bd', '61499e', '563c91', '473181', '352669', '281d54', '1b163f', '100d25']
    : ['d4b9f8', 'c2a5f3', 'aa8cee', '9573e5', '7e5cd3', '6747bc', '51359e', '382074', '211542']
  ridge(
    [
      [0, 40],
      [83, 46],
      [101, 35],
      [127, 55],
      [145, 43],
      [162, 58],
      [175, 55],
      [184, 61],
      [213, 45],
      [241, 61],
      [300, 24],
    ],
    tones[0],
    tones[1],
    1.6,
  )
  ridge(
    [
      [0, 40],
      [61, 52],
      [85, 46],
      [118, 63],
      [140, 55],
      [168, 68],
      [192, 62],
      [204, 56],
      [215, 59],
      [240, 40],
      [265, 63],
      [300, 36],
    ],
    tones[2],
    tones[3],
    1.2,
  )
  function pine(x, y, s, c) {
    box(x, y - s, 1, s + 1, c)
    for (let i = 2; i < s - 1; i++) {
      let r = Math.floor(i * 0.21 * (0.74 + rand() * 0.55))
      if (i % 4 === 1) r = Math.floor(r * 0.6)
      box(x - r, y - s + i, 2 * r + 1, 1, c)
      if (i % 3 === 0) {
        put(x - r - 1, y - s + i + 1, c)
        put(x + r + 1, y - s + i + 1, c)
      }
    }
  }
  let back = ridge(
    [
      [0, 49],
      [94, 57],
      [121, 67],
      [150, 69],
      [173, 76],
      [198, 68],
      [228, 65],
      [300, 44],
    ],
    tones[4],
    tones[4],
    0.8,
  )
  for (let x = 0; x < w; x += 2)
    pine(x, back[x] + 2, 2 + rand() * Math.min(10, Math.abs(x - sun) / 6), tones[4])
  for (let y = 73; y < h; y++) {
    let c = mix(tones[1], tones[4], (y - 73) / 27)
    box(0, y, w, 1, c)
    for (let i = 0; i < 13; i++)
      box(85 + rand() * 150, y, 1 + rand() * 10, 1, pick([tones[2], tones[3], tones[1]]))
    let t = rand() * 12 + 2
    box(sun - t / 2 + rand() * 8 - 4, y, t, 1, pick([cloud, shade, sky[2]]))
  }
  for (let i = 0; i < 2; i++) {
    let c = tones[i + 5]
    let edge = ridge(
      i === 0
        ? [
            [0, 44],
            [92, 63],
            [116, 75],
            [146, 78],
            [160, 82],
            [182, 104],
            [213, 78],
            [234, 72],
            [300, 60],
          ]
        : [
            [0, 47],
            [94, 73],
            [118, 81],
            [135, 87],
            [170, 108],
            [237, 80],
            [300, 66],
          ],
      c,
      c,
      0.6,
    )
    for (let x = 0; x < w; x += 2) {
      if (x > 145 - i * 12 && x < 215) continue
      pine(x, edge[x] + 2, rand() * Math.min(20, Math.abs(x - 172) / 3) + 3, c)
    }
  }
  for (let [x, y, s] of [
    [260, 80, 29],
    [271, 78, 40],
    [282, 80, 51],
    [293, 80, 33],
    [120, 92, 26],
    [108, 90, 40],
  ])
    pine(x, y, s, tones[6])
  const dark = tones[8]
  for (let [x, y, s] of [
    [98, 98, 50],
    [114, 97, 33],
    [128, 101, 25],
    [145, 104, 13],
    [266, 87, 39],
    [279, 89, 30],
    [291, 85, 63],
    [299, 90, 53],
  ])
    pine(x, y, s, tones[7])
  for (let [x, y, s] of [
    [271, 92, 29],
    [283, 90, 51],
    [300, 97, 66],
    [115, 107, 25],
    [95, 103, 48],
  ])
    pine(x, y, s, dark)
  for (let x = 204; x < w; x++) {
    let y = Math.round(80 + Math.max(0, 219 - x) * 0.56 + Math.sin(x * 0.18) * 1.3 + rand() * 1.6)
    box(x, y, 1, 100 - y, dark)
    if (x < 265) {
      box(x, y, 1, rand() * 3, tones[6])
      if (rand() < 0.34) box(x, y + rand() * 12, rand() * 7, 1, tones[7])
      if (rand() < 0.3) box(x, y - rand() * 3, 1, 4, dark)
    }
  }
  const cat = [
    '  #             #   ',
    '  ##           ##   ',
    '  ####  ##### ###   ',
    '  ###############   ',
    '  ###############   ',
    ' #################  ',
    ' #################  ',
    ' #################  ',
    ' #################  ',
    '  ###############   ',
    '   #############    ',
    '     #########      ',
    '       #####        ',
    '      #######       ',
    '      ########      ',
    '     #########      ',
    '     ##########     ',
    '     ##########     ',
    '     ##########     ',
    '     ##########     ',
    '     ###########    ',
    '    ############    ',
    '    ############    ',
    '  ##############    ',
  ]
  cat.forEach((row, y) =>
    [...row].forEach((p, x) => {
      if (p === '#') put(x + 224, y + 58, dark)
    }),
  )
  for (let i = 0; i < 23; i++)
    box(238 + i, 80 - Math.sin((i / 10) * Math.PI) * 2 - Math.max(0, i - 15) * 1.5, 3, 3, dark)
  box(256, 68, 5, 2, dark)
  box(255, 69, 2, 2, dark)
  for (let x of [221, 242]) {
    box(x, 65, 4, 1, dark)
    box(x, 67, 4, 1, dark)
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([uint(w), uint(h), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(pixels)),
    chunk('IEND', Buffer.alloc(0)),
  ])
  writeFileSync('public/' + (night ? 'night' : 'day') + '.png', png)
}
paint(false)
paint(true)
