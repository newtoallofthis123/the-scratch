// Original low-resolution scenery, rendered once. Only the small foreground effects move.
function backdrop(name) {
  const canvas = document.createElement('canvas')
  canvas.width = 640
  canvas.height = 360
  const g = canvas.getContext('2d'),
    tau = Math.PI * 2
  let seed = 142347
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const int = (n) => Math.floor(random() * n)
  function rect(x, y, w, h, c) {
    g.fillStyle = c
    g.fillRect(Math.floor(x), Math.floor(y), Math.ceil(w), Math.ceil(h))
  }
  function band(y, h, cols) {
    for (let j = 0; j < h; j++) {
      const a = ((cols.length - 1) * j) / h,
        i = Math.floor(a)
      const c = cols[i].map((v, k) => Math.round(v + (cols[i + 1][k] - v) * (a - i)))
      rect(0, y + j, 640, 1, 'rgb(' + c.join(',') + ')')
    }
  }
  function oval(x, y, rx, ry, c) {
    for (let j = -ry; j <= ry; j++) {
      const w = Math.round(rx * Math.sqrt(1 - (j * j) / (ry * ry)))
      rect(x - w, y + j, w * 2 + 1, 1, c)
    }
  }
  function ray(x, y, u, v, c, w = 1) {
    const n = Math.ceil(Math.max(Math.abs(x - u), Math.abs(y - v)))
    for (let j = 0; j <= n; j++) rect(x + ((u - x) * j) / n, y + ((v - y) * j) / n, w, w, c)
  }
  function clouds(y, d, light, dark) {
    for (let j = 0; j < 20; j++) {
      const x = int(640),
        k = y + int(d),
        r = 8 + int(24)
      for (let i = 0; i < 6; i++) {
        const b = x + int(95) - 30,
          h = k + int(10),
          a = Math.max(5, r - int(12))
        oval(b, h, a + 15, a, light)
        oval(b - 1, h - 4, a + 14, a - 2, dark)
      }
    }
  }
  function towers(y, h, main, side, light) {
    for (let x = -5; x < 640; ) {
      let a = int(h) + 7,
        w = 9 + int(21)
      rect(x, y - a, w, a, main)
      rect(x + w - 6, y - a, 6, a, side)
      if (random() < 0.6) {
        rect(x + 4, y - a - 4, w - 9, 5, main)
        rect(x + 6, y - a - 11, 1, 8, main)
      }
      for (let j = 3; j < a - 1; j += 5)
        for (let i = 2; i < w - 5; i += 4) if (random() > 0.64) rect(x + i, y - a + j, 2, 2, light)
      x += w + int(5)
    }
  }
  if (name === 'deep') {
    band(0, 360, [
      [25, 145, 182],
      [13, 71, 130],
      [14, 33, 89],
      [9, 9, 39],
    ])
    for (let j = 0; j < 250; j++) rect(int(640), int(21), 8 + int(35), 1, '#b9fff74d')
    for (let j = 0; j < 33; j++) {
      const x = int(620) + 50,
        b = 12 + int(40)
      for (let i = 0; i < 225; i++)
        rect(x - i * 0.53, i, b + i * 0.12, 1, 'rgba(89,224,255,' + 0.05 * (1 - i / 225) + ')')
    }
    for (let j = 0; j < 50; j++) {
      let x = int(640),
        y = 80 + int(205)
      oval(x, y, 4, 1, '#092957')
      rect(x - 5, y - 1, 1, 3, '#092957')
    }
    for (let n = 0; n < 3; n++) {
      const x = [436, 186, 548][n],
        y = [78, 155, 122][n],
        r = [37, 16, 10][n]
      for (let i = 0; i < 12; i++) {
        let u = x - r + int(2 * r)
        for (let j = 0; j < r * (1.4 + random() * 2); j++)
          rect(u + Math.sin(j * 0.11 + i) * 4 + j * 0.13, y + j, 1, 1, '#8dfff589')
      }
      for (let j = 0; j <= r; j++) {
        let w = Math.sqrt(r * r - j * j)
        rect(x - w, y - j, 2 * w, 1, '#86f7e9a0')
        rect(x - w, y - j, 3, 1, '#bafffa')
        rect(x + w, y - j, 2, 1, '#a5e9ff')
      }
      for (let i = -r; i < r; i += 5) oval(x + i, y, 3, 2, '#cdfbfd')
    }
    for (let j = 0; j < 7; j++)
      for (let x = 0; x < 640; x++) {
        let y = 255 + Math.sin(x * 0.014 + j * 0.6) * 26 + j * 14
        rect(x, y, 1, 110, '#080d2e72')
      }
    for (let x of [-18, 567, 610, 27]) {
      let y = 102 + int(160)
      rect(x, y, 44, 360, '#090d2a')
      for (let k = y + 3; k < 360; k += 11) {
        rect(x + 2, k, 39, 9, '#18254e')
        rect(x + 5, k + 2, 20, 5, '#050e26')
        rect(x + 31, k + 3, 2, 2, random() < 0.8 ? '#70efdc' : '#fb8274')
        rect(x + 36, k + 3, 2, 2, '#7b90dc')
      }
    }
    for (let j = 0; j < 6; j++)
      for (let x = 0; x <= 185; x++)
        rect(x, 110 + j * 12 + x * 0.65 + Math.sin(x * 0.03) * 26, 2, 3, '#0b1635')
  } else {
    const dawn = name === 'dawn'
    band(
      0,
      213,
      dawn
        ? [
            [85, 89, 165],
            [207, 127, 165],
            [255, 175, 127],
            [255, 231, 160],
          ]
        : [
            [9, 17, 59],
            [39, 58, 127],
            [51, 159, 179],
          ],
    )
    clouds(126, 40, dawn ? '#ffcea2' : '#3c7a9e', dawn ? '#ed92a0' : '#385889')
    oval(434, 94, 33, 33, '#ffecbb')
    if (!dawn) oval(424, 85, 32, 32, '#213571')
    if (dawn)
      for (let j = 0; j < 6; j++) {
        const x = 238 + int(100),
          y = 52 + int(50)
        ray(x - 6, y - 3, x, y, '#5d3e69')
        ray(x, y, x + 6, y - 3, '#5d3e69')
      }
    towers(
      213,
      42,
      dawn ? '#bd7391' : '#276386',
      dawn ? '#d78693' : '#3a87a2',
      dawn ? '#ffb484' : '#a5efe6',
    )
    towers(219, 26, dawn ? '#765178' : '#1b2f60', dawn ? '#9e5b81' : '#254276', '#ffdf90')
    band(
      219,
      141,
      dawn
        ? [
            [255, 172, 134],
            [170, 94, 129],
            [55, 43, 88],
          ]
        : [
            [19, 119, 152],
            [27, 45, 98],
            [6, 16, 49],
          ],
    )
    for (let j = 0; j < 1300; j++) {
      let x = int(640),
        y = int(136)
      rect(
        x,
        220 + y,
        int(21),
        1,
        Math.abs(x - 418) < 15 + random() * y * 0.6
          ? '#ffe6abaf'
          : dawn
            ? '#ffd09861'
            : '#76fef26a',
      )
    }
    if (dawn) {
      for (let x of [43, 579]) {
        rect(x, 258, 48, 100, '#271f47')
        rect(x - 6, 251, 60, 9, '#423465')
        for (let k = 0; k < 21; k++) oval(x + int(46), 239 - int(27), 3, 8, '#382946')
      }
    } else {
      for (let i = 0; i < 5; i++) rect(0, 284 + i * 16, 640, 8, '#0b1735')
      for (let x of [-8, 604]) {
        rect(x, 0, 46, 360, '#0c1936')
        rect(x + 6, 0, 21, 360, '#173e56')
        rect(x + 27, 0, 3, 360, '#418093')
      }
      rect(0, 0, 640, 30, '#101d39')
      rect(0, 30, 640, 5, '#447789')
      for (let x of [110, 208, 508]) {
        rect(x, 32, 5, 30, '#141c3e')
        ray(x + 2, 58, x - 10, 79, '#ffaf61', 3)
        ray(x + 2, 58, x + 14, 79, '#ffaf61', 3)
        rect(x - 10, 79, 27, 4, '#ffcf75')
      }
    }
  }
  return canvas
}
