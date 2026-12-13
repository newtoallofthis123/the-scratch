const ink = '#0c0b23',
  peach = '#ff9976',
  cream = '#fff0cf',
  gold = '#ffcf75',
  mint = '#7cffe2',
  red = '#ff5967',
  lilac = '#c5bde8'
const box = (x, y, w, h, c) => {
  g.fillStyle = c
  g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h))
}
function line(x, y, u, v, c, w = 1) {
  g.strokeStyle = c
  g.lineWidth = w
  g.beginPath()
  g.moveTo(x, y)
  g.lineTo(u, v)
  g.stroke()
}
function text(s, x, y, size = 10, c = cream, align = 'left') {
  g.font = 'bold ' + size + 'px Menlo, Monaco, monospace'
  g.textAlign = align
  g.fillStyle = '#0c0b23cf'
  g.fillText(s, Math.round(x), Math.round(y + 1))
  g.fillStyle = c
  g.fillText(s, Math.round(x), Math.round(y))
}
const center = (s, y, size, c) => text(s, 320, y, size, c, 'center')
function glow(x, y, r, c) {
  let f = g.createRadialGradient(x, y, 0, x, y, r)
  f.addColorStop(0, c)
  f.addColorStop(1, 'transparent')
  box(x - r, y - r, 2 * r, 2 * r, f)
}
function star(x, y, r, c) {
  box(x - r, y, 2 * r + 1, 1, c)
  box(x, y - r, 1, 2 * r + 1, c)
}
function sky(name = 'city', dim = 0.25, rain = true) {
  box(0, 0, 640, 360, ink)
  let a = images[name]
  if (a?.naturalWidth || a instanceof HTMLCanvasElement) g.drawImage(a, 0, 0, 640, 360)
  box(0, 0, 640, 360, 'rgba(12,8,35,' + dim + ')')
  if (rain)
    for (let j = 0; j < 145; j++) {
      const u = (j * 317.13 + 680 - ((clock * 42) % 680)) % 680,
        v = (j * 23.2 + clock * (155 + (j % 5) * 26)) % 370
      line(u, v, u - 1, v + 5, '#c1d9ff3a', 0.65)
    }
}
function scratch(a, c = mint) {
  const { x, y, w, dy } = a
  if (a.chip) {
    star(x, y, 1, peach)
    return
  }
  g.save()
  g.shadowColor = c
  g.shadowBlur = 5
  line(x, y, x + w, y + dy, c, 1.6)
  g.restore()
  const h = y + dy * 0.49
  line(x + w * 0.49, h, x + w * 0.56, h + 6, c, 0.8)
  line(x + w * 0.56, h + 6, x + w * 0.64, h + 5, c, 0.7)
  line(x + w * 0.8, y + dy * 0.8, x + w * 0.89, y + dy * 0.8 - 7, c, 0.7)
  let t = (clock * 0.37 + x) % 1
  star(x + t * w, y + t * dy, 1 + Math.round(wave(clock, 1.2) * 2), cream)
}
const letters = {
  T: '11111001000010000100001000010000100',
  H: '10001100011000111111100011000110001',
  E: '11111100001000011110100001000011111',
  S: '01111100001000001110000010000111110',
  C: '01111100001000010000100001000001111',
  R: '11110100011000111110101001001010001',
  A: '01110100011000111111100011000110001',
}
function logo(s, x, y, z) {
  for (let ch of s) {
    for (const [dy, c] of [
      [z * 0.84, ink],
      [z * 0.48, '#c15862'],
      [0, cream],
    ])
      [...letters[ch]].forEach((v, j) => {
        if (+v) box(x + (j % 5) * z, y + Math.floor(j / 5) * z + dy, z, z, c)
      })
    x += 6 * z
  }
}
function hero(x, y, scale = 1, vx = 0) {
  g.save()
  g.translate(Math.round(x), Math.round(y))
  g.scale(scale, scale)
  Art.hero(g, { x: 0, y: 0, ground: '0', ready: true, vx, dir: 1 }, clock)
  g.restore()
}
function title() {
  sky('city', 0.1)
  logo('THE', 44, 41, 4)
  logo('SCRATCH', 43, 83, 8)
  text('Every attempt leaves a mark.', 45, 170, 12)
  scratch({ x: 319, y: 257, w: 206, dy: -49 })
  hero(409, 236, 2)
  box(0, 308, 640, 52, '#09081de8')
  text('ENTER', 22, 330, 11, mint)
  text(data.run.started ? 'Continue  /  ' + (names[data.run.n] || 'Dawn') : 'Begin', 69, 330, 11)
  text('MUMBAI   02:43 AM', 619, 330, 10, cream, 'right')
  text(
    [
      data.run.started ? 'N  New run' : '',
      data.done ? 'L  Room select' : '',
      data.secret ? 'H  /hidden' : '',
      'M  ' + (data.muted ? 'Unmute' : 'Mute'),
    ]
      .filter(Boolean)
      .join('    '),
    22,
    348,
    9,
    lilac,
  )
  text('NoobScience', 619, 348, 9, peach, 'right')
}
function hud(s) {
  box(0, 0, 640, 21, '#0c0b23ec')
  text(
    s.n < 8
      ? pad(s.n + 1) + '  /  ' + names[s.n]
      : 'CLEAN INSTALL   ' + (s.n - 7) + '  /  ' + names[s.n],
    10,
    14,
    10,
  )
  if (s.n < 8)
    for (let j = 0; j < 3; j++)
      line(280 + 9 * j, 15, 285 + 9 * j, 6, j < s.marks.length ? mint : '#564b78', 2)
  text(s.p.ready ? '◆ DASH' : '◇ DASH', 372, 14, 9, s.p.ready ? mint : lilac)
  text('↻ ' + (practice ? 'practice' : data.run.history.length), 443, 14, 9, lilac)
  text(time(attempt.length / 4), 550, 14, 9, cream, 'right')
  text('ESC  Ⅱ', 628, 14, 9, lilac, 'right')
  box(0, 338, 640, 22, '#09091fe8')
  center(notice > 0 ? notify : hints[s.n], 353, 10, notice > 0 ? gold : cream)
  if (s.clear > 0 && s.clear < 84) box(0, 336, (640 * s.clear) / 84, 2, mint)
  if (s.n === 5) text('Desktop ' + (s.plane + 1), 11, 39, 10, mint)
  if (s.n === 8 || s.n === 9) {
    box(195, 30, 250, 17, ink)
    box(197, 32, (246 * s.closed) / 3, 13, '#246051')
    center(
      (s.n === 8 ? 'Selections escaped' : 'Processes closed') + '    ' + s.closed + ' / 3',
      42,
      9,
    )
  }
  if (debug) {
    box(6, 48, 256, 17, ink)
    text(
      'x ' +
        Math.round(s.p.x) +
        ' y ' +
        Math.round(s.p.y) +
        ' vx ' +
        Math.round(s.p.vx) +
        ' vy ' +
        Math.round(s.p.vy) +
        ' t ' +
        s.tick,
      10,
      60,
      9,
      mint,
    )
  }
  if (retry) box(0, 0, 640, 360, 'rgba(255,122,116,' + retry / 210 + ')')
  if (stageDelay) box(0, 0, 640, 360, 'rgba(10,9,30,' + (1 - stageDelay / 66) + ')')
}
function arena(s) {
  const n = s.n,
    T = s.tick / 120
  sky(
    n === 3
      ? 'rail'
      : (n === 5 && s.plane) || n === 6 || n === 10
        ? 'deep'
        : n === 4
          ? 'dawn'
          : 'city',
    n === 10 ? 0.71 : n === 4 ? 0.41 : 0.29,
    n !== 5 && n !== 10,
  )
  if (n >= 8) box(0, 0, 640, 360, '#2b002833')
  if (n === 3) {
    // Reflected carriage lights and wires pass at different speeds.
    for (let row = 0; row < 2; row++) {
      const speed = 60 + row * 130
      for (let j = 0; j < 15; j++) {
        const x = 700 - ((j * 59 + T * speed) % 800),
          y = 293 + row * 25 + Math.sin(j) * 3
        box(x, y, 7 + row * 13, 1, row ? '#f9aa609c' : '#eddbac61')
      }
    }
  }
  if ((n === 5 && s.plane) || n === 6 || n === 10) {
    for (let j = 0; j < 56; j++) {
      const x = ((j * 179.45) % 643) + 3 * Math.sin(T + j),
        y = 350 - ((j * 43.6 + T * (7 + (j % 13))) % 360)
      box(x, y, 1, j % 5 ? 1 : 2, '#9afff880')
    }
  }
  g.save()
  g.translate(
    Math.round(Math.sin(clock * 150) * shake),
    -Math.round(s.camera) + Math.round(Math.cos(clock * 174) * shake),
  )
  if (n === 0 && !data.secret) {
    glow(267, 70, 16, '#ffbe6177')
    text('/?', 267, 74, 10, gold, 'center')
  }
  const z = gate(s)
  if (z && z.y > 128) {
    box(z.x, 128, z.w, z.y - 128, '#511a39')
    for (let y = 129; y < z.y - 3; y += 6) box(z.x + 3, y, z.w - 6, 2, red)
  }
  for (const a of s.platforms) {
    if (a.y < s.camera - 80 || a.y > s.camera + 370) continue
    g.save()
    if (a.name === 'glass') {
      if (a.echo && a.off) {
        if (a.chip) star(a.x, a.y, 1, peach)
        else line(a.x, a.y, a.x + a.w, a.y + a.dy, '#82759c85', 1)
      } else {
        if ((a.player || a.echo) && held.KeyV) g.globalAlpha = 0.22
        if (a.player && s.marks.length === 3 && a === s.marks[0])
          g.globalAlpha = 0.48 + 0.48 * wave(clock, 0.52)
        scratch(a, a.echo || a.player ? gold : mint)
      }
      if (a.exit) Art.cursor(g, a.x + a.w / 2 - 4, a.y, 46, clock)
    } else {
      if (a.off && a.plane === undefined) {
        g.restore()
        continue
      }
      if (a.off) {
        box(a.x, a.y, a.w, a.h, '#0d14387a')
        g.globalAlpha = 0.9
        g.strokeStyle = mint
        g.setLineDash([4, 4])
        g.strokeRect(a.x, a.y, a.w, a.h)
        g.setLineDash([])
        text('Z', a.x + a.w / 2, a.y + 19, 11, mint, 'center')
      } else Art.pane(g, a, T)
      if (a.pulse) {
        const v = wave(T + (a.id === '3' ? 0.46 : 0), 1.875)
        box(a.x, a.y - 3, a.w * v, 2, mint)
        if (v > 0.48 && v < 0.98) text('↑', a.x + a.w / 2, a.y - 8, 13, mint, 'center')
      }
      if (a.drag || a.warn) {
        Art.cursor(g, a.x + a.w - 7, a.y + 5, 23, clock)
        if (a.warn) box(a.x, a.y, a.w, 2, red)
      }
      if (a.exit) Art.house(g, a.x + a.w / 2, a.y, T)
      if (a.lock != null) {
        box(a.x, a.y, a.w, 3, red)
        if (a.id === s.p.ground && s.hold > 0) box(a.x, a.y - 3, (a.w * s.hold) / 30, 2, cream)
        text('×', a.x + a.w - 6, a.y + 9, 10, cream, 'center')
      }
      if (a.next && s.attack) {
        g.strokeStyle = peach
        g.setLineDash([3, 3])
        g.strokeRect(a.x, a.next, a.w, a.h)
      }
    }
    if (debug) box(a.x, a.y, a.w, 1, '#00ff00')
    g.restore()
  }
  if (n === 9) {
    const q = ballAt(s)
    Art.ball(g, q.x, q.y, 13, clock)
  }
  if (n === 10) {
    let edge = Math.min(s.wall, s.camera + 336)
    if (s.wall > edge)
      text('↑  ' + Math.round(s.wall - s.p.y) + ' px', 625, edge - 7, 9, peach, 'right')
    box(0, s.wall, 640, 360, '#fff3dc')
    box(0, s.wall - 3, 640, 3, red)
    for (let i = 0; i < 80; i++) box(i * 8, s.wall - wave(clock + i, 1) * 9, 8, 10, '#ffe6d5aa')
  }
  const r = s.attack
  if (r) {
    let left = (r.until - s.tick) / 120
    box(r.x, r.y, r.w, r.h, left < 0.32 ? '#ff354180' : '#ff464d44')
    g.strokeStyle = red
    g.strokeRect(r.x + 0.5, r.y + 0.5, r.w, r.h)
    box(r.x, r.y - 3, r.w * clamp(left / 1.25, 0, 1), 3, red)
    text('LOCK  ' + left.toFixed(1), r.x + r.w / 2, r.y - 8, 10, cream, 'center')
    Art.cursor(g, r.x + r.w - 12, r.y + 4, 52, clock)
  } else if (n === 8 || n === 9)
    Art.cursor(g, clamp(s.p.x + 50, 40, 568), 65 + 9 * Math.sin(clock * 3), 54, clock)
  let path = data.best[n]?.path,
    j = attempt.length
  if (data.ghost && path && j < path.length) {
    g.globalAlpha = 0.3
    Art.hero(
      g,
      { x: path[j], y: path[j + 1], dir: path[j + 2], dash: path[j + 3], ready: true },
      clock,
    )
    g.globalAlpha = 1
  }
  for (const a of trail) {
    g.globalAlpha = a.life * 3
    Art.hero(g, a, clock)
  }
  g.globalAlpha = 1
  for (const a of particles) box(a.x, a.y, 2, 2, a.color)
  if (s.last && retry) {
    g.globalAlpha = retry / 32
    line(s.last.x, s.last.y, s.last.x + s.last.w, s.last.y + s.last.dy, cream, 3)
    g.globalAlpha = 1
  }
  if (
    s.tick - s.lastLand < 50 &&
    s.p.ground &&
    s.platforms.some((a) => a.name === 'glass' && a.id === s.p.ground)
  ) {
    text('◆', s.p.x, s.p.y - 29 - (s.tick - s.lastLand) * 0.14, 9, mint, 'center')
  }
  if (!retry) {
    glow(s.p.x, s.p.y - 10, 24, '#ffe2863d')
    Art.hero(g, s.p, clock)
  }
  g.restore()
  hud(s)
}
function ending() {
  sky('dawn', 0.18, false)
  const f = clamp(age / 3, 0, 1),
    x = 52 + f * 140,
    y = 186 + Math.sin(f * 6.28) * 18 + f * 46
  Art.pane(g, { x: 0, y: 232, w: 219, h: 81, name: 'localhost' }, clock)
  Art.pane(g, { x: 422, y: 210, w: 218, h: 80, name: 'projects' }, clock)
  Art.house(g, 535, 210, clock)
  if (age < 4) {
    const leave = clamp(age - 3, 0, 1)
    Art.cursor(g, x - leave * 142, y + leave * 142, 57, clock)
  }
  if (trace > 0.005) scratch({ x: 219, y: 232, w: trace * 203, dy: -22 }, cream)
  const travel = clamp((toastTime - 0.4) / 2.1, 0, 1)
  const hx = age < 3 ? x : 192 + 24 * clamp(age - 3, 0, 1) + travel * 313
  hero(
    hx,
    age < 3 ? y : 232 - 22 * clamp((hx - 219) / 203, 0, 1),
    1,
    travel > 0 && travel < 1 ? 165 : 0,
  )
  if (age >= 4 && trace < 1) {
    glow(219 + 203 * trace, 232 - 22 * trace, 16, '#ffffae99')
    star(219 + 203 * trace, 232 - 22 * trace, 4, cream)
    star(422, 210, 4, cream)
    box(0, 316, 640, 44, '#08091bda')
    center('Draw a scratch between the stars, or hold X.', 342, 11)
  }
  if (toastTime > 2.7)
    box(0, 0, 640, 360, 'rgba(12,11,35,' + clamp((toastTime - 2.7) / 0.7, 0, 1) + ')')
}
function card(title, lines, foot) {
  box(0, 0, 640, 360, '#09091f99')
  center(title, 101, 20, cream)
  lines.forEach((s, i) => center(s, 145 + 23 * i, 11, i === 0 ? gold : cream))
  center(foot, 309, 10, mint)
}
function render() {
  g.save()
  if (mode === 'title') title()
  else if (mode === 'play') arena(state)
  else if (mode === 'end') ending()
  else if (mode === 'pause') {
    sky('city', 0.5)
    card(
      'Paused',
      [
        'Arrows  Move / aim     Space  Jump     X  Dash',
        'Z  Swap desktops     R  Retry     Hold C  Clear glass',
        'Hold V  Ignore old marks     G  Ghost ' + (data.ghost ? 'on' : 'off'),
        'M  Sound ' + (data.muted ? 'off' : 'on') + '     T  Title screen',
        'A failed dash leaves a ledge. Only the newest three stay.',
      ],
      'ESC   Resume',
    )
  } else if (mode === 'select') {
    sky('deep', 0.64, false)
    center('Replay a room', 37, 17)
    for (let i = 0; i < 11; i++) {
      let y = 68 + 22 * i
      if (selection === i) box(104, y - 14, 432, 20, '#594364')
      text(
        (selection === i ? '▸ ' : '  ') + pad(i + 1) + '  ' + names[i],
        112,
        y,
        11,
        selection === i ? gold : cream,
      )
      text(data.best[i] ? time(data.best[i].ticks) : '—', 524, y, 10, mint, 'right')
    }
    center('↑ ↓  Select    ENTER  Replay    ESC  Back', 333, 10)
  } else if (mode === 'credits') {
    sky('dawn', 0.44, false)
    card(
      'Welcome home, Noob.',
      [
        time(data.last.time) + '    ·    ' + data.last.falls + ' falls',
        data.last.falls ? 'Every attempt leaves a mark.' : 'Achievement   /   works on my machine',
        '',
        'The Scratch   •   Made for Ishan',
        'Mumbai, one computer later.',
      ],
      'ENTER   Title screen    ·    Room select unlocked',
    )
  } else if (mode === 'secret') {
    sky('city')
    card(
      '~/public_html/.home',
      [
        'Hi! I’m Ishan.',
        'Something feels like ours only when you give it time.',
        '',
        'Letting Things Sit   /   January 2025',
        'This page is missing from the sitemap.',
      ],
      'ESC   Back',
    )
  } else if (mode === 'confirm') {
    sky()
    card(
      'Start a new night?',
      ['Your current checkpoint will be replaced.', 'Personal bests and discoveries stay.'],
      'N   Start over      ESC   Cancel',
    )
  } else if (mode === 'bossIntro') installIntro()
  else if (mode === 'story') prologue()
  else sky()
  if (volatile) text('Session only · storage unavailable', 10, 32, 9, red)
  g.restore()
}

function prologue() {
  sky('city', 0.17)
  // A moonlit desktop with a single unlisted page. Each line types onto the glass.
  const t = age,
    open = storyIndex > 0
  const bob = Math.round(2 * Math.sin(t * 3)),
    x = 125,
    y = 84
  box(x + 6, y + 6, 349, 155, '#09092188')
  box(x - 2, y - 2, 354, 158, ink)
  box(x, y, 350, 155, '#19172e')
  box(x, y, 350, 17, '#4c4262')
  ;[red, gold, mint].forEach((c, i) => box(x + 6 + i * 9, y + 6, 5, 5, c))
  text(open ? 'Migration Assistant' : 'noobscience.in / ...', x + 174, y + 12, 9, cream, 'center')
  if (!open) {
    text('~/public_html/.home', x + 22, y + 48, 11, mint)
    const s = 'Hi! I’m Ishan.'
    text(s.slice(0, Math.floor(17 * t)) + (t % 1 < 0.65 ? '▌' : ''), x + 22, y + 80, 17)
    text('Last modified   May 15, 2024', x + 22, y + 112, 9, lilac)
    hero(x + 293, y + 135 - 24 * Math.sin(Math.PI * clamp((t - 0.4) / 0.6, 0, 1)), 2)
  } else {
    text('Moving your files to a new computer', x + 29, y + 49, 12)
    box(x + 30, y + 75, 290, 6, ink)
    box(x + 30, y + 75, 261 * clamp(t, 0, 1), 6, mint)
    text('1 item left behind', x + 30, y + 112, 11, gold)
    hero(x + 287, y + 144 + bob, 1.8)
  }
  box(0, 278, 640, 82, '#0b0b21ef')
  center(
    open
      ? 'He has lived here for years. Take him with you.'
      : 'One last night on this Mac. You open a page you never linked.',
    301,
    11,
  )
  center(
    open ? 'Aim with arrows. Hold Space to jump. Press X to dash.' : 'Mumbai   /   2:43 AM',
    322,
    10,
    lilac,
  )
  center(open ? 'ENTER   Start' : 'ENTER   Continue', 346, 10, mint)
}
function installIntro() {
  sky('city', 0.5)
  const a = clamp(age / 1.4, 0, 1),
    x = 562 - a * 230,
    y = 46 + a * 90
  Art.pane(g, { x: 99, y: 91, w: 168, h: 112, name: 'projects' }, clock)
  Art.pane(g, { x: 221, y: 146, w: 159, h: 108, name: 'transfer' }, clock)
  if (age > 1.15) {
    box(331, 137, 160, 83, ink)
    box(332, 138, 158, 81, '#292641')
    text('Sort By', 343, 155, 11)
    box(334, 164, 154, 21, '#ac4455')
    text('Clean Up', 343, 179, 11)
    text('Force Quit', 343, 204, 11, lilac)
  }
  Art.cursor(g, x + 12 * clamp(age - 1.2, 0, 1), y + 34 * clamp(age - 1.2, 0, 1), 54, clock)
  box(0, 277, 640, 83, '#09091fe9')
  center('CLEAN INSTALL', 304, 17, peach)
  center('Get out of the selection before the cursor clicks.', 325, 10)
  center('ENTER   Face the cursor', 347, 10, mint)
}
