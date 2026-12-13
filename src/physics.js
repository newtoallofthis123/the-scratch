// One call to advance is one tick. Inputs are held except jump, dash and swap (edges).
function room(n, history = [], marks = []) {
  const s = {
    n,
    tick: 0,
    plane: 0,
    marks,
    closed: 0,
    locks: [],
    attack: null,
    events: [],
    freeze: 0,
    echoes: n === 10 ? echoes(history) : [],
    camera: 0,
    clear: 0,
    chain: 0,
    wall: 394,
    hold: 0,
  }
  s.platforms = layout(s)
  const a = s.platforms[0],
    x = a.x + 30
  s.p = {
    x,
    y: roof(a, x),
    vx: 0,
    vy: 0,
    dir: 1,
    ground: a.id,
    ready: true,
    dash: 0,
    buffer: 0,
    grace: 10,
  }
  return s
}
function finishLine(s) {
  const p = s.p
  if (s.origin) {
    let a = mark('scratch', s.origin.x, s.origin.y, p.x, p.y)
    if (a.y < 348 && a.y + a.dy < 348) s.last = a
    s.origin = null
  }
}
function deathMark(s) {
  finishLine(s)
  const a = s.last
  if (a) {
    const next = s.marks.filter((b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y) > 3).slice(-2)
    next.push(a)
    s.marks = next.map((b, i) => ({ ...b, id: 'm' + i, player: true }))
  }
  return a
    ? { x: a.x, y: a.y, w: a.w, dy: a.dy, n: s.n }
    : { x: s.p.x, y: s.p.y, chip: true, n: s.n, w: 0, dy: 0 }
}
function boss(s) {
  const { p, tick, n } = s
  if (n === 8 && !s.attack && tick % 300 === 146) {
    s.attack = { x: clamp(p.x - 63, 0, 514), y: 116, w: 126, h: 244, until: tick + 154 }
    s.events.push('lock')
  }
  if (n === 9) {
    const a = s.platforms.find((a) => a.id === p.ground)
    if (!s.attack && a?.lock != null) {
      if (++s.hold >= 30) {
        s.attack = { x: a.x - 8, y: a.y - 44, w: a.w + 16, h: 162, lock: a.lock, until: tick + 136 }
        s.hold = 0
        s.events.push('lock')
      }
    } else s.hold = 0
    const q = ballAt(s)
    if (Math.hypot(q.x - p.x, q.y - p.y + 11) < 17 && !p.dash) s.dead = 'Beachball'
  }
  const r = s.attack
  if (r && tick >= r.until) {
    if (p.x > r.x - 4 && p.x < r.x + r.w + 4 && p.y > r.y && p.y - 20 < r.y + r.h)
      s.dead = 'Selected'
    s.closed++
    s.attack = null
    s.events.push('close')
    if (n === 9) s.locks.push(r.lock)
    if (s.closed === 3 && !s.dead) s.won = true
  }
}
function advance(s, k = {}) {
  const p = s.p,
    events = (s.events = [])
  if (s.dead || s.won) return
  if (k.jump) p.buffer = 14
  if (s.freeze > 0) {
    s.freeze--
    return
  }
  s.tick++
  if (k.swap && s.n === 5) {
    s.plane ^= 1
    events.push('swap')
  }
  if (k.clear) {
    if (++s.clear === 84) {
      s.marks = []
      s.last = null
      events.push('clear')
    }
  } else s.clear = 0
  const old = s.platforms,
    b = (s.platforms = layout(s))
  const base = b.find((a) => a.id === p.ground && !a.off)
  if (base) {
    const before = old.find((a) => a.id === p.ground)
    p.x += base.x - before.x
    p.y = roof(base, p.x)
    p.grace = 11
    p.ready = true
  } else p.ground = null
  const dir = k.x || 0
  if (dir) p.dir = dir
  if (k.dash && p.ready && !p.dash) {
    const dx = dir || (k.y ? 0 : p.dir),
      dy = k.y || 0,
      scale = 655 / Math.hypot(dx, dy)
    p.dash = 17
    p.ready = false
    p.grace = p.buffer = 0
    p.ground = null
    s.origin = { x: p.x, y: p.y }
    p.vx = dx * scale
    p.vy = dy * scale
    s.freeze = 3
    events.push('dash')
    return
  }
  const prev = p.y,
    was = p.ground
  let ballistic = p.dash > 0
  if (!ballistic) {
    let boost = base && base.dy * dir > 0 && Math.abs(base.dy / base.w) > 0.23
    const speed = boost ? 278 : 172
    const accel = base ? 22 : 13
    if (!base && dir * p.vx > speed) p.vx -= dir * 1.15
    else p.vx += clamp(dir * speed - p.vx, -accel, accel)
    if (p.buffer > 0 && p.grace > 0) {
      const up = base?.pulse ? Math.max(0, (old.find((a) => a.id === base.id).y - base.y) * 120) : 0
      p.vy = -365 - up * 1.46
      p.grace = p.buffer = 0
      p.ground = null
      events.push(up > 30 ? 'launch' : 'jump')
    }
    p.grace--
    p.buffer--
    if (!k.held && p.vy < -174) p.vy = -174
    p.vy = Math.min(p.vy + 910 * DT, 500)
  }
  p.x = clamp(p.x + p.vx * DT, 7, 633)
  p.y += p.vy * DT
  if (s.n !== 10 && p.y < 30) {
    p.y = 30
    p.vy = 0
  }
  p.ground = null
  let best = Infinity,
    land
  for (const a of b) {
    if (
      a.off ||
      ((a.echo || a.player) && k.ignore) ||
      p.x < a.x - 4 ||
      p.x > a.x + a.w + 4 ||
      p.vy < 0 ||
      (ballistic && p.vy === 0)
    )
      continue
    const y = roof(a, p.x)
    const riding = was === a.id && !ballistic
    if ((riding || (prev <= y + 1.35 && p.y >= y)) && y < best) {
      best = y
      land = a
    }
  }
  if (land) {
    p.y = best
    p.ground = land.id
    p.grace = 11
    p.vy = 0
    if (was !== land.id) {
      events.push(!p.ready && land.name === 'glass' ? 'refill' : 'land')
      s.chain++
      s.lastLand = s.tick
    }
    p.ready = true
    if (land.exit && Math.abs(p.x - land.x - land.w / 2) < 23) s.won = true
  }
  if (ballistic && (--p.dash === 0 || land)) {
    finishLine(s)
    p.dash = 0
    p.vx = clamp(p.vx, -212, 212)
    p.vy = clamp(p.vy, -136, 170)
  }
  if (s.tick - s.lastLand > 128) s.chain = 0
  if (s.n === 8 || s.n === 9) boss(s)
  const gateBox = gate(s)
  if (
    gateBox &&
    p.x > gateBox.x - 5 &&
    p.x < gateBox.x + gateBox.w + 5 &&
    p.y > 128 &&
    p.y - 19 < gateBox.y
  )
    s.dead = 'Window closed'
  if (s.n === 10) {
    s.camera = Math.min(s.camera, p.y - 164 + Math.min(140, Math.max(0, p.y - 165)))
    s.camera = Math.max(-774, s.camera)
    s.wall = Math.min(394 - s.tick * DT * 26, s.camera + 390)
    if (p.y > s.wall) s.dead = 'Erased'
  }
  if (p.y > s.camera + 388) s.dead = 'Fell'
  if (s.dead) s.won = false
  if (s.n === 0 && Math.hypot(p.x - 267, p.y - 83) < 18) s.secret = true
}
