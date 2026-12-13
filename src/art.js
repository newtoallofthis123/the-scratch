// The Scratch — handcrafted pixel art. 640x360, 1 unit = 1 art pixel.
// Every function takes the 2D context first and leaves its state untouched.
const Art = (() => {
  const INK = '#10122b',
    CREAM = '#fff1cf',
    CREAM2 = '#e9cfa6',
    CREAM3 = '#c9a98c',
    COAL = '#1a1730',
    MINT = '#72f7dc',
    MINT2 = '#3fc7b4',
    DIM = '#9a8fb5',
    RED = '#ff5a46',
    RED2 = '#c2323d',
    RED3 = '#ff9a7a',
    GOLD = '#ffce70',
    PINK = '#ff856f',
    LAV = '#b19bda'
  const TAU = Math.PI * 2,
    rnd = Math.round
  const R = (g, x, y, w, h, c) => {
    g.fillStyle = c
    g.fillRect(rnd(x), rnd(y), rnd(w), rnd(h))
  }
  const P = (g, x, y, c) => {
    g.fillStyle = c
    g.fillRect(rnd(x), rnd(y), 1, 1)
  }
  const hash = (n) => {
    n = Math.sin(n * 127.1 + 311.7) * 43758.5453
    return n - Math.floor(n)
  }
  const spr = (g, rows, x, y, pal) => {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j]
      let i = 0
      while (i < r.length) {
        const ch = r[i],
          c = pal[ch]
        if (!c) {
          i++
          continue
        }
        let k = i
        while (k < r.length && r[k] === ch) k++
        g.fillStyle = c
        g.fillRect(x + i, y + j, k - i, 1)
        i = k
      }
    }
  }

  // 3x5 pixel font
  const F = {
    A: '.#.#.####.##.#.',
    B: '##.#.###.#.###.',
    C: '.###..#..#...##',
    D: '##.#.##.##.###.',
    E: '####..##.#..###',
    F: '####..##.#..#..',
    G: '.###..#.##.#.##',
    H: '#.##.####.##.#.',
    I: '###.#..#..#.###',
    J: '..#..#..##.#.#.',
    K: '#.##.###.#.##.#',
    L: '#..#..#..#..###',
    M: '#.#####.##.##.#',
    N: '##.#.##.##.##.#',
    O: '.#.#.##.##.#.#.',
    P: '##.#.###.#..#..',
    Q: '.#.#.##.###..##',
    R: '##.#.###.#.##.#',
    S: '.###...#...###.',
    T: '###.#..#..#..#.',
    U: '#.##.##.##.#.##',
    V: '#.##.##.#.#..#.',
    W: '#.##.#######.##',
    X: '#.##.#.#.#.##.#',
    Y: '#.##.#.#..#..#.',
    Z: '###..#.#.#..###',
    0: '####.##.##.####',
    1: '.#.##..#..#.###',
    2: '##...#.#.#..###',
    3: '##...#.#...###.',
    4: '#.##.####..#..#',
    5: '####..##...###.',
    6: '.###..####.####',
    7: '###..#.#..#..#.',
    8: '####.#####.####',
    9: '####.####..###.',
    $: '.####..#..####.',
    '~': '...#..###..#...',
    '/': '..#..#.#.#..#..',
    '>': '#...#...#.#.#..',
    '.': '.............#.',
    ':': '....#.....#....',
    '-': '......###......',
    '%': '#.#..#.#.#..#.#',
    '@': '####.##.##...##',
    _: '............###',
    '+': '....#.###.#....',
    '=': '...###...###...',
    '(': '.#.#..#..#...#.',
    ')': '.#...#..#..#.#.',
    '!': '.#..#..#.....#.',
    '?': '##...#.#.....#.',
    "'": '.#..#..........',
    ',': '..........#.#..',
    '|': '.#..#..#..#..#.',
    '*': '....#.###.#....',
  }
  function text(g, s, x, y, c, cap) {
    g.fillStyle = c
    x = rnd(x)
    y = rnd(y)
    let n = 0
    for (const ch of s.toUpperCase()) {
      if (cap != null && n >= cap) break
      n++
      const f = F[ch]
      if (f)
        for (let i = 0; i < 15; i++)
          if (f[i] === '#') g.fillRect(x + (i % 3), y + ((i / 3) | 0), 1, 1)
      x += 4
    }
  }
  const tw = (s) => s.length * 4 - 1

  // ───────────────────────── hero ─────────────────────────
  const EARS = {
    up: ['...b.........b....', '...bb.......bb....', '...bwb.....bwb....'],
    back: ['..................', '..bb.......bb.....', '.bwwb.....bwwb....'],
    perk: ['....b.......b.....', '...bb.......bb....', '...bwb.....bwb....'],
  }
  const BODY = [
    '..bwwwbbbbbwwwb...',
    '..bwwwwwwwwwwwwb..',
    '.bwwwwwwwwwwwwwwb.',
    '.bwwwwwwwbbbbbwwb.',
    '.bswwwwbbkkkkkbwb.',
    '.bswwwbkkkkkkkkbb.',
    '.bswwwbkkkkkkkkkb.',
    '.bsswwbkkkkkkkkkb.',
    '.bsswwbkkkkkkkkkb.',
    '.bssswwbkkkkkkkb..',
    '..bssswwbbbbbbbb..',
    '..bwwwwwwwwwwwwb..',
    '..bwwwwwwwwwwwwb..',
    '..bwwwwwwwwwwwwb..',
    '.bswwwwwwwwwwwwwb.',
    '.bswwwwwwwwwwwwwb.',
    '.bsswwwwwwwwwwwsb.',
    '..bssssssssssssb..',
    '...bbbbbbbbbbbb...',
  ]
  const HP = { b: INK, w: CREAM, s: CREAM2, k: COAL }
  function foot(g, x, lift, stretch) {
    const h = 3 + stretch
    R(g, x, -h - lift, 4, h, INK)
    R(g, x + 1, -h - lift, 2, h - 1, CREAM)
    P(g, x + 1, -h - lift + h - 2, CREAM2)
  }
  function hero(g, p, t) {
    g.save()
    g.translate(rnd(p.x), rnd(p.y))
    g.scale(p.dir < 0 ? -1 : 1, 1)
    const dash = p.dash > 0,
      air = !dash && p.ground == null,
      vx = Math.abs(p.vx || 0),
      vy = p.vy || 0
    const run = !air && !dash && vx > 20,
      fr = run ? Math.floor(t * 14) % 4 : 0
    let bob = 0,
      ears = 'up',
      feet
    if (dash) {
      ears = 'back'
      feet = [
        [-6, 2, 0],
        [0, 1, 0],
      ]
    } else if (air) {
      if (vy < -120) {
        ears = 'back'
        feet = [
          [-5, 1, 1],
          [2, 2, 0],
        ]
      } else if (vy > 160) {
        ears = 'perk'
        feet = [
          [-6, 0, 1],
          [2, 0, 1],
        ]
      } else
        feet = [
          [-5, 1, 0],
          [2, 0, 0],
        ]
    } else if (run) {
      bob = fr % 2 ? -1 : 0
      feet = [
        [
          [-6, 0, 0],
          [-3, 0, 0],
          [-2, 2, 0],
          [-4, 1, 0],
        ][fr],
        [
          [2, 2, 0],
          [0, 1, 0],
          [1, 0, 0],
          [-1, 0, 0],
        ][fr],
      ]
    } else {
      bob = (t * 1.6) % 1 < 0.5 ? 0 : 1
      feet = [
        [-5, 0, 0],
        [1, 0, 0],
      ]
    }
    // dash streaks
    if (dash) {
      for (let i = 0; i < 5; i++) {
        const y = -22 + i * 4 + rnd(hash(i + Math.floor(t * 30)) * 2),
          l = 6 + rnd(hash(i * 7 + Math.floor(t * 30)) * 10)
        R(g, -12 - l, y, l, 1, i % 2 ? MINT : 'rgba(114,247,220,.45)')
      }
    }
    // scarf tail (behind body)
    const s = dash ? 1.25 : Math.min(1, vx / 220),
      ay = -11 + bob
    const segs = []
    for (let i = 1; i <= 10; i++) {
      const k = i / 10
      const droop =
        (1 - Math.min(1, s)) * i * 0.78 - Math.max(-1.2, Math.min(1.2, vy / 500)) * i * 0.55
      const wave = Math.sin(t * (7 + 7 * s) - i * 0.85) * (0.3 + k * 1.6) * (0.45 + s * 0.7)
      segs.push([-5 - i * (1.25 + 0.55 * s), ay + droop + wave])
    }
    for (let i = segs.length - 1; i >= 0; i--) {
      const [x, y] = segs[i],
        w = i > 7 ? 1 : 2
      R(g, x - 1, y - 1, w + 1, 4, INK)
    }
    for (let i = segs.length - 1; i >= 0; i--) {
      const [x, y] = segs[i]
      R(g, x, y, 2, 2, i % 4 === 3 ? RED3 : RED)
      P(g, x, y + 1, RED2)
    }
    const tip = segs[9]
    P(g, tip[0] - 1, tip[1] + 2, RED)
    P(g, tip[0] - 2, tip[1] + (((t * 12) | 0) % 2), RED2)
    // feet
    for (const [x, l, st] of feet) foot(g, x, l, st)
    // body
    const top = -25 + bob
    spr(g, EARS[ears], -9, top, HP)
    spr(g, BODY, -9, top + 3, HP)
    // inner ear blush
    P(g, -5, top + 2, '#e8a7a0')
    if (ears !== 'back') P(g, 3, top + 2, '#e8a7a0')
    // eyes
    const ec = p.ready === false ? DIM : MINT,
      blink =
        t % 3.9 < 0.11 || (t % 3.9 > 0.24 && t % 3.9 < 0.33 && hash(Math.floor(t / 3.9)) > 0.6)
    const ey = top + 9
    if (blink) {
      R(g, 0, ey + 1, 2, 1, ec)
      R(g, 4, ey + 1, 2, 1, ec)
    } else if (dash) {
      R(g, 0, ey, 2, 1, ec)
      R(g, 4, ey, 2, 1, ec)
      P(g, 1, ey + 1, ec)
      P(g, 5, ey + 1, ec)
    } else {
      const look = air && vy > 160 ? 1 : 0
      R(g, 0, ey + look, 2, 2, ec)
      R(g, 4, ey + look, 2, 2, ec)
      if (p.ready !== false) {
        P(g, 1, ey + look, '#ffffff')
        P(g, 5, ey + look, '#ffffff')
      } else {
        P(g, 0, ey + 1 + look, '#6d6489')
        P(g, 4, ey + 1 + look, '#6d6489')
      }
    }
    // ready glint on hood
    if (p.ready !== false && !dash && (t * 0.7) % 1 < 0.08) P(g, -4, top + 5, '#ffffff')
    // scarf wrap
    R(g, -7, top + 13, 14, 1, INK)
    R(g, -7, top + 14, 15, 3, RED)
    R(g, -7, top + 16, 15, 1, RED2)
    R(g, -7, top + 17, 14, 1, INK)
    R(g, -6, top + 14, 12, 1, RED3)
    P(g, 8, top + 14, INK)
    P(g, 8, top + 15, INK)
    P(g, 8, top + 16, INK)
    // knot at the back
    R(g, -9, top + 14, 3, 3, RED2)
    R(g, -8, top + 14, 2, 2, RED)
    P(g, -10, top + 15, INK)
    P(g, -9, top + 17, INK)
    // bag + strap
    const bb = run ? (fr % 2 ? 0 : 1) : air ? (vy < 0 ? 1 : -1) : 0
    for (let i = 0; i < 3; i++) P(g, -5 + i, top + 20 - i, '#552f51')
    const bx = -12,
      by = top + 18 + bb
    R(g, bx, by, 6, 6, INK)
    R(g, bx + 1, by + 1, 4, 4, '#8a4d6e')
    R(g, bx + 1, by + 1, 4, 2, '#a8607e')
    P(g, bx + 3, by + 3, GOLD)
    R(g, bx + 1, by + 4, 4, 1, '#6b3a58')
    g.restore()
  }

  // ───────────────────────── pane ─────────────────────────
  const TINT = {
    frnk: '#2c3d3f',
    trove: '#3d2d52',
    keepsake: '#4b3343',
    tardis: '#22345f',
    localhost: '#3a3950',
    projects: '#30405c',
    transfer: '#3c3454',
  }
  const BG = {
    frnk: '#0b1020',
    trove: '#150e24',
    keepsake: '#241826',
    tardis: '#0c1430',
    localhost: '#efe0c0',
    projects: '#1a1f33',
    transfer: '#151a2e',
  }
  function pane(g, a, t) {
    g.save()
    const x = rnd(a.x),
      y = rnd(a.y),
      w = rnd(a.w),
      h = rnd(a.h),
      n = a.name || 'projects'
    R(g, x + 3, y + 4, w, h, 'rgba(4,5,18,.55)')
    R(g, x - 1, y - 1, w + 2, h + 2, INK)
    R(g, x, y, w, h, BG[n] || '#1a1f33')
    // title bar
    R(g, x, y + 3, w, 7, TINT[n] || '#3a3950')
    R(g, x, y + 3, w, 1, 'rgba(255,241,207,.16)')
    R(g, x, y + 10, w, 1, INK)
    const L = [
      ['#ff5f57', '#ffa19c'],
      ['#febc2e', '#ffe08a'],
      ['#28c840', '#8ef0a0'],
    ]
    for (let i = 0; i < 3; i++) {
      const lx = x + 3 + i * 5
      R(g, lx, y + 5, 3, 3, L[i][0])
      P(g, lx, y + 5, L[i][1])
    }
    if (w >= 58) {
      const lab = n === 'projects' ? '~/projects' : n,
        cap = Math.floor((w - 22) / 4)
      const s = lab.slice(0, cap)
      text(g, s, Math.max(x + 19, x + w / 2 - tw(s) / 2 + 4), y + 4, '#d9d0ee')
    }
    // cream ledge = the platform surface
    R(g, x - 1, y - 1, w + 2, 1, INK)
    R(g, x, y, w, 2, CREAM)
    R(g, x, y + 2, w, 1, CREAM3)
    for (let i = 0; i < w; i += 7) P(g, x + i + ((i / 7) % 2 ? 3 : 0), y + 1, CREAM2)
    const sh = ((t * 28) % (w + 40)) - 20
    for (let i = 0; i < 6; i++) if (sh + i >= 0 && sh + i < w) P(g, x + sh + i, y, '#ffffff')
    // content
    const cx = x + 1,
      cy = y + 11,
      cw = w - 2,
      ch = h - 12
    if (ch > 2) {
      g.beginPath()
      g.rect(cx, cy, cw, ch)
      g.clip()
      ;(C[n] || C.projects)(g, cx, cy, cw, ch, t)
    }
    g.restore()
  }

  const TERM = [
    '$ frnk up',
    '> lily: on it',
    '> max: building',
    '$ cd ~/the-scratch',
    '> ok  8 rooms',
    '$ git status',
    '> clean',
    '$ npm run dev',
    '> ready :3000',
    '$ frnk agents',
    '> 3 running',
    '$ ping tardis',
    '> 2 ms',
    '$ frnk send max',
    '> sent',
  ]
  const C = {
    frnk(g, x, y, w, h, t) {
      const lh = 7,
        n = Math.max(1, Math.floor((h - 1) / lh)),
        per = 1.5,
        k = 3 + Math.floor(t / per),
        f = (t / per) % 1
      for (let j = 0; j < n; j++) {
        const idx = k - (n - 1) + j
        if (idx < 0) continue
        const s = TERM[idx % TERM.length],
          ly = y + 2 + j * lh,
          last = j === n - 1
        const c = s[0] === '$' ? MINT : '#cfc6e6',
          cap = last ? Math.floor(f * 1.6 * s.length) : 99
        text(g, s, x + 2, ly, c, cap)
        if (s[0] === '$' && (!last || cap > 0)) text(g, '$', x + 2, ly, PINK)
        if (last && (t * 2.5) % 1 < 0.6) R(g, x + 2 + Math.min(cap, s.length) * 4, ly, 3, 5, CREAM)
      }
      // faint scanline shimmer
      const sy = y + ((t * 20) % (h + 6)) - 3
      R(g, x, sy, w, 1, 'rgba(114,247,220,.06)')
    },
    trove(g, x, y, w, h, t) {
      const mid = y + h / 2,
        beat = Math.exp(-((t / 0.46875) % 1) * 5),
        ph = (t * 0.18) % 1,
        n = Math.floor((w - 4) / 3)
      R(g, x, rnd(mid), w, 1, '#2a1f40')
      for (let i = 0; i < n; i++) {
        const e =
          (Math.sin(i * 0.73 + t * 4.2) * 0.5 + 0.5) *
          (Math.sin(i * 0.19 - t * 1.1) * 0.35 + 0.65) *
          (0.55 + 0.45 * beat)
        const env = Math.sin((Math.PI * (i + 0.5)) / n) * 0.5 + 0.5,
          a = Math.max(1, Math.round(e * env * (h / 2 - 2))),
          bx = x + 2 + i * 3,
          played = i / n < ph
        R(g, bx, mid - a, 2, a * 2 + 1, played ? PINK : LAV)
        P(g, bx, mid - a, played ? '#ffd0c4' : '#e6dcff')
        P(g, bx + 1, mid - a, played ? '#ffd0c4' : '#e6dcff')
      }
      const px = x + 2 + ph * n * 3
      R(g, px, y, 1, h, MINT)
      R(g, px - 1, y, 3, 1, MINT)
    },
    keepsake(g, x, y, w, h, t) {
      const ph = Math.min(h - 4, 36),
        pw = Math.min(w - 4, Math.max(22, Math.round(ph * 1.05))),
        gap = 4,
        n = Math.max(1, Math.floor((w - 2) / (pw + gap)))
      const off = x + Math.floor((w - (n * (pw + gap) - gap)) / 2)
      const PAL = [
        ['#2b2557', '#5b3f7a', '#d46a7e', '#ffb27a', '#1d1a3a', '#3f6b8f'],
        ['#13284f', '#24508a', '#5fa2c9', '#d6f2ff', '#173040', '#2f7f8a'],
        ['#3a1f3f', '#8a3d63', '#ff8a5c', '#ffd27a', '#26193a', '#a24a5c'],
        ['#0f1d33', '#26405e', '#7a5ca8', '#f2b5d4', '#1a2a2a', '#3d6a5a'],
      ]
      for (let i = 0; i < n; i++) {
        const px = off + i * (pw + gap),
          py = y + 2 + (i % 2),
          q = PAL[i % 4],
          iw = pw - 4,
          ih = ph - (ph > 14 ? 8 : 4)
        R(g, px + 1, py + 1, pw, ph, 'rgba(0,0,0,.35)')
        R(g, px, py, pw, ph, CREAM)
        R(g, px, py + ph - 1, pw, 1, CREAM3)
        const ix = px + 2,
          iy = py + 2
        for (let r = 0; r < ih; r++)
          R(g, ix, iy + r, iw, 1, q[Math.min(3, Math.floor((r / ih) * 4.2))])
        const sx = ix + rnd(iw * 0.68),
          sy = iy + rnd(ih * 0.32) + rnd(Math.sin(t * 0.6 + i) * 1)
        R(g, sx - 1, sy - 1, 3, 3, q[3])
        P(g, sx, sy - 2, q[3])
        P(g, sx, sy + 2, q[3])
        P(g, sx - 2, sy, q[3])
        P(g, sx + 2, sy, q[3])
        P(g, sx, sy, '#ffffff')
        const hz = iy + Math.round(ih * 0.62)
        for (let c = 0; c < iw; c++) {
          const m = Math.round(
            (Math.sin(c * 0.35 + i * 2) * 0.5 + 0.5) * ih * 0.22 +
              (Math.sin(c * 0.9 + i) * 0.5 + 0.5) * 2,
          )
          R(g, ix + c, hz - m, 1, m, q[4])
        }
        for (let r = hz; r < iy + ih; r++) {
          R(g, ix, r, iw, 1, q[5])
          if ((r + Math.floor(t * 3)) % 3 === 0)
            R(
              g,
              ix + ((r * 7 + Math.floor(t * 6)) % iw),
              r,
              Math.min(3, iw - ((r * 7 + Math.floor(t * 6)) % iw)),
              1,
              'rgba(255,241,207,.55)',
            )
        }
        if (ph > 14) R(g, px + 3, py + ph - 5, Math.min(pw - 6, 10 + i * 3), 1, '#c9a98c')
        if ((t * 1.3 + i * 0.37) % 1 < 0.12) {
          P(
            g,
            ix + rnd(hash(i + Math.floor(t)) * iw),
            iy + 1 + rnd(hash(i * 3 + Math.floor(t)) * ih * 0.3),
            '#ffffff',
          )
        }
      }
    },
    tardis(g, x, y, w, h, t) {
      const rw = w > 90 ? Math.round(w * 0.55) : w - 4,
        n = Math.max(1, Math.floor((h - 2) / 7))
      for (let i = 0; i < n; i++) {
        const ry = y + 2 + i * 7,
          rx = x + 2
        R(g, rx, ry, rw, 6, '#1d2a52')
        R(g, rx, ry, rw, 1, '#34477e')
        R(g, rx, ry + 5, rw, 1, '#0a1028')
        for (let l = 0; l < 3; l++) {
          const on = hash(i * 13 + l * 5 + Math.floor(t * (3 + l * 2))) > (l ? 0.45 : 0.15)
          P(g, rx + 2 + l * 3, ry + 2, on ? [MINT, GOLD, '#ff6f6f'][l] : '#24305a')
          if (on) P(g, rx + 2 + l * 3, ry + 3, 'rgba(114,247,220,.25)')
        }
        for (let s = 0; s < Math.floor((rw - 16) / 5); s++)
          R(g, rx + 12 + s * 5, ry + 2, 4, 2, '#0f1838')
        const act = Math.floor((Math.sin(t * 3 + i * 1.7) * 0.5 + 0.5) * Math.min(12, rw - 14))
        R(g, rx + rw - 2 - act, ry + 4, act, 1, '#4d7bd1')
      }
      if (w > 90) {
        const gx = x + rw + 5,
          gw = w - rw - 7,
          gy = y + 2,
          gh = h - 4
        R(g, gx, gy, gw, gh, '#0a1028')
        for (let r = gy + 3; r < gy + gh; r += 4) R(g, gx, r, gw, 1, '#121c3e')
        let prev = null
        for (let c = 0; c < gw; c++) {
          const v =
            Math.sin((c + t * 14) * 0.21) * 0.3 +
            Math.sin((c + t * 14) * 0.07) * 0.25 +
            hash(Math.floor(c + t * 14)) * 0.2
          const yy = gy + gh - 2 - Math.round((v * 0.5 + 0.5) * (gh - 4))
          R(g, gx + c, yy, 1, gy + gh - yy, 'rgba(77,123,209,.22)')
          P(g, gx + c, yy, MINT)
          if (prev != null && Math.abs(prev - yy) > 1)
            R(g, gx + c, Math.min(prev, yy), 1, Math.abs(prev - yy), MINT)
          prev = yy
        }
        const lamp = Math.sin(t * 3) * 0.5 + 0.5
        R(g, gx + gw - 5, gy + 2, 3, 3, lamp > 0.5 ? '#cfe6ff' : '#5b7bd1')
      }
    },
    localhost(g, x, y, w, h, t) {
      R(g, x, y, w, 6, '#d9c6a2')
      R(g, x + 2, y + 1, Math.min(w - 4, 70), 4, '#fff6e0')
      text(g, 'localhost:3000', x + 3, y + 1, '#8a7a66', Math.floor((Math.min(w - 4, 70) - 2) / 4))
      const by = y + 8
      if (h < 14) return
      const shim = ((t * 40) % (w + 30)) - 15
      const bar = (bx, yy, bw, bh, c) => {
        R(g, bx, yy, bw, bh, c)
        const s0 = Math.max(bx, x + shim),
          s1 = Math.min(bx + bw, x + shim + 8)
        if (s1 > s0) R(g, s0, yy, s1 - s0, bh, '#fff8e8')
      }
      const lw = w > 70 ? Math.round(w * 0.6) : w - 6
      text(g, '404', x + 3, by, INK)
      text(g, 'hidden page', x + 17, by, '#8a7a66', Math.floor((lw - 16) / 4))
      for (let i = 0; i < Math.floor((h - 17) / 4); i++)
        bar(x + 3, by + 8 + i * 4, Math.max(8, lw - 6 - ((i * 13) % 17)), 2, '#d6c19c')
      if (w > 70) {
        const lx = x + w - Math.round((w - lw) / 2) - 2,
          ly = y + Math.round(h / 2) + 3,
          a = Math.floor(t * 10) % 8
        for (let i = 0; i < 8; i++) {
          const an = (i / 8) * TAU,
            d = (i - a + 8) % 8
          R(
            g,
            lx + Math.round(Math.cos(an) * 5) - 1,
            ly + Math.round(Math.sin(an) * 5) - 1,
            2,
            2,
            d === 0 ? PINK : d < 3 ? '#e0a090' : '#d6c19c',
          )
        }
      }
    },
    projects(g, x, y, w, h, t) {
      const sb = w > 80 ? Math.min(30, Math.round(w * 0.22)) : 0
      if (sb) {
        R(g, x, y, sb, h, '#141829')
        for (let i = 0; i < Math.floor((h - 3) / 6); i++) {
          R(g, x + 3, y + 3 + i * 6, 3, 3, ['#6ea8ff', PINK, MINT, GOLD][i % 4])
          R(g, x + 8, y + 4 + i * 6, sb - 12, 1, '#4a5170')
        }
      }
      const gx = x + sb + 3,
        cols = Math.max(1, Math.floor((w - sb - 3) / 17)),
        rows = Math.max(1, Math.floor((h - 2) / 16)),
        sel = Math.floor(t / 1.1) % (cols * rows)
      const names = ['ROOMS', 'ART', 'SFX', 'LILY', 'MAX', 'TROVE', 'OLD', 'NEW', 'TMP', 'BIN']
      for (let r = 0; r < rows; r++)
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c,
            fx = gx + c * 17,
            fy = y + 3 + r * 16
          if (i === sel) {
            R(g, fx - 1, fy - 1, 15, 15, '#2f4f8f')
            R(g, fx - 1, fy - 1, 15, 1, '#5b80c9')
          }
          const col = i % 5 === 3 ? PINK : i % 5 === 4 ? MINT2 : '#6ea8ff',
            dk = i % 5 === 3 ? '#c05c61' : i % 5 === 4 ? '#2a8a80' : '#3f72c7'
          R(g, fx + 1, fy + 1, 5, 2, dk)
          R(g, fx + 1, fy + 2, 12, 8, dk)
          R(g, fx + 1, fy + 3, 12, 7, col)
          R(g, fx + 1, fy + 3, 12, 1, '#ffffff55')
          const nm = names[i % names.length]
          if (h >= 24) text(g, nm.slice(0, 3), fx + 1, fy + 11, i === sel ? CREAM : '#9aa3c7')
        }
    },
    transfer(g, x, y, w, h, t) {
      const p = (0.27 + t * 0.06) % 1,
        pct = Math.floor(p * 100)
      const mon = (mx, my, on) => {
        R(g, mx, my, 14, 10, INK)
        R(g, mx + 1, my + 1, 12, 8, on ? '#2f4f8f' : '#3a3550')
        R(g, mx + 5, my + 10, 4, 2, INK)
        R(g, mx + 3, my + 12, 8, 1, INK)
        if (on) {
          R(g, mx + 2, my + 2, 10, 2, '#5b80c9')
          P(g, mx + 6, my + 5, CREAM)
          P(g, mx + 7, my + 5, CREAM)
        } else {
          for (let i = 0; i < 3; i++) R(g, mx + 2, my + 2 + i * 2, 4 + ((i * 3) % 6), 1, '#6f6690')
        }
      }
      const big = h >= 34 && w >= 70
      if (big) {
        const my = y + 3,
          lx = x + 4,
          rx = x + w - 18
        mon(lx, my, false)
        mon(rx, my, p > 0.98 || ((t * 2) % 1 < 0.5 && p > 0.9))
        const a = lx + 16,
          b = rx - 2
        for (let k = a; k < b; k += 3) P(g, k, my + 5, '#3a4466')
        for (let i = 0; i < 3; i++) {
          const q = (t * 0.7 + i / 3) % 1,
            px = a + q * (b - a - 3)
          R(g, px, my + 4, 3, 3, [GOLD, PINK, MINT][i])
          P(g, px, my + 4, '#ffffff')
        }
      }
      const bh = 5,
        by = big ? y + h - bh - 8 : y + Math.max(1, Math.round((h - bh) / 2) - 3),
        bx = x + 4,
        bw = w - 8
      R(g, bx - 1, by - 1, bw + 2, bh + 2, INK)
      R(g, bx, by, bw, bh, '#2a2f4a')
      const fw = Math.round(bw * p)
      R(g, bx, by, fw, bh, MINT2)
      R(g, bx, by, fw, 1, MINT)
      for (let s = Math.floor(t * 12) % 6; s < fw; s += 6)
        R(g, bx + s, by + 1, 2, bh - 1, 'rgba(255,255,255,.22)')
      const lab = pct + '%'
      if (by + bh + 7 <= y + h) text(g, lab, bx + bw - tw(lab), by + bh + 2, '#cfc6e6')
      if (by + bh + 7 <= y + h && w > 60)
        text(g, 'migrating', bx, by + bh + 2, '#7e77a0', Math.floor((bw - tw(lab) - 4) / 4))
    },
  }

  // ───────────────────────── cursor ─────────────────────────
  const ARROW = [
    'b...........',
    'bb..........',
    'bwb.........',
    'bwwb........',
    'bwwwb.......',
    'bwwwwb......',
    'bwwwwwb.....',
    'bwwwwwwb....',
    'bwwwwwwwb...',
    'bwwwwwwwwb..',
    'bwwwwwwwwwb.',
    'bwwwwwwbbbbb',
    'bwwwbwwb....',
    'bwwbbwwb....',
    'bwb..bwwb...',
    'bb...bwwb...',
    'b.....bwwb..',
    '......bwwb..',
    '.......bb...',
  ]
  function cursor(g, x, y, size, t) {
    g.save()
    const k = size / ARROW.length,
      X = (i) => rnd(x + i * k),
      Y = (j) => rnd(y + j * k),
      sh = Math.max(1, rnd(k * 1.5))
    const run = (j, c, col) => {
      const row = ARROW[j]
      let i = 0
      while (i < row.length) {
        if (!c(row[i])) {
          i++
          continue
        }
        let e = i
        while (e < row.length && c(row[e])) e++
        g.fillStyle = col
        g.fillRect(X(i), Y(j), X(e) - X(i), Y(j + 1) - Y(j))
        i = e
      }
    }
    g.translate(sh, sh)
    for (let j = 0; j < ARROW.length; j++) run(j, (ch) => ch !== '.', 'rgba(4,5,18,.45)')
    g.translate(-sh, -sh)
    for (let j = 0; j < ARROW.length; j++) {
      run(j, (ch) => ch === 'b', INK)
      run(j, (ch) => ch === 'w', j >= 10 ? '#e8e6f2' : '#ffffff')
    }
    // shimmer sweeping down the arrow
    const s = ((t * 0.9) % 1.6) * ARROW.length
    for (let j = 0; j < ARROW.length; j++) {
      const d = Math.abs(j - s)
      if (d < 1.5) {
        const row = ARROW[j],
          i0 = row.indexOf('w')
        if (i0 >= 0) {
          g.fillStyle = 'rgba(114,247,220,.35)'
          g.fillRect(X(i0), Y(j), Math.max(1, rnd(k)), Y(j + 1) - Y(j))
        }
      }
    }
    g.restore()
  }

  // ───────────────────────── ball ─────────────────────────
  const BALL = [
    ['#ff4f6d', '#c2304f'],
    ['#ff9f40', '#c8701e'],
    ['#ffd94a', '#c9a520'],
    ['#5ee07a', '#2fa34e'],
    ['#4ab8ff', '#2a7fc4'],
    ['#9a6bff', '#6a43c9'],
  ]
  function ball(g, x, y, r, t) {
    g.save()
    x = rnd(x)
    y = rnd(y)
    r = Math.max(2, rnd(r))
    const spin = t * 7,
      r2 = r * r
    for (let dy = -r; dy <= r; dy++) {
      let cur = null,
        st = 0
      const flush = (e) => {
        if (cur) {
          g.fillStyle = cur
          g.fillRect(x + st, y + dy, e - st, 1)
        }
      }
      for (let dx = -r; dx <= r + 1; dx++) {
        let col = null
        const d = dx * dx + dy * dy
        if (dx <= r && d <= r2) {
          if (d > (r - 1) * (r - 1)) col = INK
          else {
            const a = ((Math.atan2(dy, dx) + spin) / TAU) * 6,
              seg = ((Math.floor(a) % 6) + 6) % 6,
              dark = dx + dy > r * 0.35
            col = BALL[seg][dark ? 1 : 0]
            if ((dx + r * 0.42) ** 2 + (dy + r * 0.42) ** 2 < r2 * 0.05) col = '#ffffff'
            else if (d < r2 * 0.02) col = '#fff1cf'
          }
        }
        if (col !== cur) {
          flush(dx)
          cur = col
          st = dx
        }
      }
    }
    g.restore()
  }

  // ───────────────────────── house ─────────────────────────
  function disc(g, cx, cy, r, col) {
    for (let dy = -r; dy <= r; dy++) {
      const hw = Math.floor(Math.sqrt(r * r - dy * dy))
      R(g, cx - hw, cy + dy, hw * 2 + 1, 1, col)
    }
  }
  function house(g, x, y, t) {
    g.save()
    x = rnd(x)
    y = rnd(y)
    const pulse = Math.sin(t * 2.2) * 0.5 + 0.5
    disc(g, x, y - 13, rnd(22 + pulse * 3), 'rgba(255,206,112,.07)')
    disc(g, x, y - 13, rnd(16 + pulse * 2), 'rgba(255,206,112,.09)')
    R(g, x - 15, y, 30, 1, 'rgba(255,206,112,.35)')
    R(g, x - 10, y + 1, 20, 1, 'rgba(255,206,112,.18)')
    // smoke
    for (let i = 0; i < 3; i++) {
      const q = (t * 0.45 + i / 3) % 1,
        sx = x + 8 + Math.sin(q * 6 + i) * 2 + q * 3,
        sy = y - 28 - q * 12,
        sz = q < 0.5 ? 2 : 3
      g.globalAlpha = (1 - q) * 0.7
      R(g, sx, sy, sz, sz, '#cfc6e6')
      g.globalAlpha = 1
    }
    // chimney
    R(g, x + 5, y - 29, 6, 9, INK)
    R(g, x + 6, y - 28, 4, 8, '#9b5a63')
    R(g, x + 6, y - 28, 4, 1, '#c0767c')
    // walls
    R(g, x - 13, y - 17, 26, 17, INK)
    R(g, x - 12, y - 16, 24, 16, '#ecc9a0')
    R(g, x + 6, y - 16, 6, 16, '#d3a888')
    for (let r = y - 13; r < y - 1; r += 4) R(g, x - 12, r, 24, 1, '#e0b98f')
    // roof
    for (let k = 0; k < 14; k++) {
      const hw = 1 + k,
        ry = y - 31 + k
      R(g, x - hw - 1, ry, hw * 2 + 2, 1, INK)
      if (k > 0) {
        R(g, x - hw, ry, hw * 2, 1, PINK)
        R(g, x + 1, ry, hw - 1, 1, '#d9675f')
        P(g, x - hw, ry, '#ffb39f')
      }
    }
    R(g, x - 16, y - 18, 32, 2, INK)
    R(g, x - 15, y - 18, 30, 1, '#c05c61')
    // window
    const fl = 0.75 + 0.25 * Math.sin(t * 9) * Math.sin(t * 3.1),
      wc = fl > 0.85 ? CREAM : GOLD
    R(g, x - 10, y - 13, 8, 7, INK)
    R(g, x - 9, y - 12, 6, 5, wc)
    R(g, x - 9, y - 12, 6, 1, '#fff8e6')
    R(g, x - 6, y - 12, 1, 5, INK)
    R(g, x - 9, y - 10, 6, 1, INK)
    // door
    R(g, x + 1, y - 12, 7, 12, INK)
    R(g, x + 2, y - 11, 5, 11, '#6b3a58')
    R(g, x + 2, y - 11, 2, 11, GOLD)
    R(g, x + 2, y - 11, 1, 11, CREAM)
    P(g, x + 6, y - 6, GOLD)
    R(g, x, y - 1, 9, 1, '#3a2440')
    // porch star above door
    if ((t * 0.8) % 1 < 0.5) P(g, x + 4, y - 14, CREAM)
    g.restore()
  }

  return { hero, pane, cursor, ball, house }
})()
