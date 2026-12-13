const canvas = document.querySelector('canvas'),
  g = canvas.getContext('2d')
g.imageSmoothingEnabled = false
const storageName = location.pathname.endsWith('/test.html')
  ? 'scratch.test'
  : 'noobscience.scratch'
const fresh = () => ({ n: 0, history: [], marks: [], ticks: 0, started: false })
let data = {
    run: fresh(),
    best: {},
    done: false,
    secret: false,
    perfect: false,
    muted: false,
    ghost: true,
  },
  db,
  volatile = false
let mode = 'load',
  resumeMode = '',
  state = room(0),
  held = {},
  edges = {},
  particles = [],
  trail = [],
  attempt = [],
  practice = false,
  age = 0,
  clock = 0,
  shake = 0,
  notify = '',
  notice = 0,
  selection = 0,
  debug = false,
  trace = 0,
  dragging = false,
  retry = 0,
  stageDelay = 0,
  toastTime = 0,
  storyIndex = 0,
  seenTip = false
const pad = (x) => String(x).padStart(2, '0')
const time = (t) =>
  pad(Math.floor(t / 7200)) +
  ':' +
  pad(Math.floor(t / 120) % 60) +
  '.' +
  pad(Math.floor(((t % 120) * 100) / 120))
function switchTo(next) {
  mode = next
  age = 0
  edges = {}
  held = {}
  dragging = false
}
function tell(s, t = 1.4) {
  notify = s
  notice = t
}
function save() {
  try {
    if (db) {
      const tx = db.transaction('games', 'readwrite')
      tx.onabort = () => {
        db = null
        save()
      }
      tx.objectStore('games').put(data, 'night')
    } else localStorage.setItem(storageName + '-v1', JSON.stringify(data))
  } catch {
    volatile = true
  }
}
async function boot() {
  try {
    db = await new Promise((ok, no) => {
      const req = indexedDB.open(storageName, 1)
      req.onupgradeneeded = () => req.result.createObjectStore('games')
      req.onsuccess = () => ok(req.result)
      req.onerror = no
    })
    const d = await new Promise((ok, no) => {
      const r = db.transaction('games').objectStore('games').get('night')
      r.onsuccess = () => ok(r.result)
      r.onerror = no
    })
    if (d) data = d
  } catch {
    db = null
    try {
      const d = localStorage.getItem(storageName + '-v1')
      if (d) data = JSON.parse(d)
    } catch {
      volatile = true
    }
  }
  if (data.muted) sound('mute')
  switchTo('title')
}
function enter(n, marks = [], history = data.run.history) {
  state = room(n, history, marks)
  attempt = []
  particles = []
  trail = []
  retry = stageDelay = shake = notice = 0
  switchTo('play')
  if (n === 10 && history.length)
    tell(history.length + ' falls remembered   ·   Hold V to pass through echoes', 3.4)
}
function checkpoint(n) {
  data.run.n = n
  data.run.marks = []
  save()
}
function startRun() {
  practice = false
  data.run = fresh()
  data.run.started = true
  storyIndex = 0
  save()
  switchTo('story')
}
function continueRun() {
  practice = false
  if (data.run.n === 11) beginEnd()
  else enter(data.run.n, data.run.marks)
}
function startRoom() {
  if (practice) {
    enter(selection, [], [])
    return
  }
  if (data.run.started) continueRun()
  else startRun()
}
function beginEnd() {
  trace = 0
  switchTo('end')
}
function complete() {
  if (!data.run.history.length) data.perfect = true
  data.done = true
  data.run.started = false
  data.last = { time: data.run.ticks, falls: data.run.history.length }
  save()
  sound('win')
  switchTo('credits')
}
function pause() {
  if (mode === 'pause') switchTo(resumeMode)
  else if (['play', 'story', 'end', 'bossIntro'].includes(mode)) {
    resumeMode = mode
    switchTo('pause')
  }
}
function press(k) {
  if (mode === 'load') return
  sound('start')
  if (k === 'KeyM') {
    data.muted = sound('mute')
    save()
    tell(data.muted ? 'Sound off' : 'Sound on')
    return
  }
  if (k === 'KeyG') {
    data.ghost = !data.ghost
    save()
    tell(data.ghost ? 'Ghost on' : 'Ghost off')
    return
  }
  if (k === 'Backquote') {
    debug = !debug
    return
  }
  if (k === 'Escape') {
    if (mode === 'secret' || mode === 'select' || mode === 'confirm' || mode === 'credits') {
      switchTo('title')
      practice = false
    } else pause()
    return
  }
  const ok = k === 'Enter' || k === 'Space'
  if (mode === 'pause') {
    if (k === 'KeyT') {
      practice = false
      switchTo('title')
    } else if (ok) pause()
    return
  }
  if (mode === 'title') {
    if (ok) {
      practice = false
      startRoom()
    } else if (k === 'KeyN') {
      if (data.run.started) switchTo('confirm')
      else startRun()
    } else if (k === 'KeyL' && data.done) {
      selection = 0
      switchTo('select')
    } else if (k === 'KeyH' && data.secret) switchTo('secret')
    return
  }
  if (mode === 'confirm') {
    if (k === 'KeyN') startRun()
    return
  }
  if (mode === 'select') {
    if (k === 'ArrowDown' || k === 'ArrowRight') selection = (selection + 1) % 11
    if (k === 'ArrowUp' || k === 'ArrowLeft') selection = (selection + 10) % 11
    if (ok) {
      practice = true
      startRoom()
    }
    return
  }
  if (mode === 'story') {
    if (ok) {
      if (++storyIndex >= 2) enter(0)
      else age = 0
    }
    return
  }
  if (mode === 'bossIntro') {
    if (ok) enter(8)
    return
  }
  if (mode === 'credits') {
    if (ok) switchTo('title')
    return
  }
  if (mode !== 'play' || stageDelay || retry) return
  if (k === 'KeyR') {
    fall('Retry')
    return
  }
  if (k === 'Space' || k === 'KeyW') edges.jump = true
  if (k === 'KeyX' || k === 'ShiftLeft' || k === 'ShiftRight') edges.dash = true
  if (k === 'KeyZ') edges.swap = true
}
onkeydown = (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey || e.code === 'Tab') return
  e.preventDefault()
  if (!e.repeat) {
    press(e.code)
    held[e.code] = true
  }
}
onkeyup = (e) => (held[e.code] = false)
onblur = () => {
  held = {}
  edges = {}
  if (mode === 'play' && !stageDelay) pause()
}
function point(e) {
  const b = canvas.getBoundingClientRect()
  return [((e.clientX - b.left) * 640) / b.width, ((e.clientY - b.top) * 360) / b.height]
}
canvas.onpointerdown = (e) => {
  canvas.focus()
  if (mode === 'end' && age > 4) {
    const [x, y] = point(e)
    if (Math.abs(x - 219 - trace * 203) < 40 && Math.abs(y - 232 + trace * 22) < 40) {
      dragging = true
      canvas.setPointerCapture(e.pointerId)
    }
  } else if (['title', 'story', 'bossIntro', 'credits'].includes(mode)) press('Enter')
}
canvas.onpointermove = (e) => {
  if (mode !== 'end' || !dragging) return
  const [x, y] = point(e)
  if (Math.abs(y - 232 + trace * 22) < 55) trace = clamp((x - 219) / 203, trace, 1)
}
canvas.onpointerup = canvas.onpointercancel = () => (dragging = false)
function spark(x, y, color, count = 12) {
  for (let i = 0; i < count; i++)
    particles.push({
      x,
      y,
      vx: Math.random() * 170 - 85,
      vy: -Math.random() * 116,
      life: 0.18 + Math.random() * 0.32,
      color,
    })
}
function fall(reason) {
  if (retry || stageDelay) return
  const s = state,
    a = deathMark(s)
  if (!practice) {
    data.run.history.push(a)
    data.run.marks = s.marks
    save()
  }
  retry = 32
  shake = 4
  sound('reset')
  spark(s.p.x, Math.min(s.camera + 335, s.p.y), '#ff8b79', 27)
  if (a.w && !seenTip) {
    tell('Your dash left a golden ledge. Land on it to dash again.', 3.2)
    seenTip = true
  } else if (reason !== 'Fell' && reason !== 'Retry') tell(reason, 0.75)
}
function nextRoom() {
  const n = state.n
  if (practice) {
    switchTo('select')
    return
  }
  checkpoint(n + 1)
  if (n === 7) switchTo('bossIntro')
  else if (n === 10) beginEnd()
  else enter(n + 1)
}
function playTick() {
  const s = state,
    p = s.p
  if (stageDelay) {
    if (!--stageDelay) nextRoom()
    return
  }
  if (retry) {
    if (!--retry) {
      state = room(s.n, practice ? [] : data.run.history, s.marks)
      attempt = []
      trail = []
      edges = {}
    }
    return
  }
  const k = {
    ...edges,
    x: Number(!!(held.ArrowRight || held.KeyD)) - Number(!!(held.ArrowLeft || held.KeyA)),
    y: Number(!!(held.ArrowDown || held.KeyS)) - Number(!!held.ArrowUp),
    held: !!(held.Space || held.KeyW),
    clear: held.KeyC,
    ignore: held.KeyV,
  }
  edges = {}
  if (!practice) data.run.ticks++
  advance(s, k)
  if (attempt.length < 86400) attempt.push(Math.round(p.x), Math.round(p.y), p.dir, p.dash)
  if (s.secret && !data.secret) {
    data.secret = true
    save()
    tell('Hidden page found   ·   H on the title screen', 3)
    sound('collect')
  }
  if (p.dash && s.tick % 2 === 0) trail.push({ ...p, life: 0.14 })
  for (const ev of s.events) {
    const soundName =
      {
        refill: 'collect',
        launch: 'collect',
        swap: 'collect',
        lock: 'jump',
        close: 'reset',
        clear: 'collect',
      }[ev] || ev
    sound(soundName)
    if (ev === 'dash' || ev === 'close' || ev === 'swap') {
      shake = ev === 'close' ? 5 : 2
      spark(p.x, p.y - 8, '#8affeb')
    }
    if (ev === 'refill' || ev === 'launch' || ev === 'land')
      spark(p.x, p.y, ev === 'land' ? '#ffe6b5' : '#70ffec', ev === 'land' ? 5 : 18)
    if (ev === 'clear') {
      if (!practice) {
        data.run.marks = []
        save()
      }
      tell('Glass cleared')
    }
  }
  if (s.n === 3 && s.tick % 225 === 112 && !s.freeze) sound('crest')
  if (s.dead) {
    fall(s.dead)
    return
  }
  if (s.won) {
    const prev = data.best[s.n]
    if (attempt.length < 86400 && !s.marks.length && (!prev || attempt.length / 4 < prev.ticks)) {
      data.best[s.n] = { ticks: attempt.length / 4, path: attempt }
      save()
    }
    spark(p.x, p.y, '#ffd471', 30)
    sound('win')
    stageDelay = 66
  }
}
function tick() {
  clock += DT
  age += DT
  notice -= DT
  shake *= 0.91
  for (const a of particles) {
    a.x += a.vx * DT
    a.y += a.vy * DT
    a.vy += 285 * DT
    a.life -= DT
  }
  particles = particles.filter((a) => a.life > 0)
  trail = trail.filter((a) => (a.life -= DT) > 0)
  if (mode === 'play') playTick()
  if (mode === 'end' && age >= 4) {
    if (held.KeyX) trace = Math.min(1, trace + DT * 0.69)
    if (trace >= 0.96) {
      trace = 1
      toastTime += DT
      if (toastTime >= 3.4) {
        toastTime = 0
        complete()
      }
    }
  }
  window.scoreMode =
    mode === 'play' ? (state.n >= 8 ? 2 : state.n === 3 || state.chain >= 2 ? 1 : 0) : 0
}
let before = performance.now(),
  lag = 0
function loop(now) {
  lag += clamp((now - before) / 1000, 0, 0.1)
  before = now
  while (lag >= DT) {
    tick()
    lag -= DT
  }
  render()
  requestAnimationFrame(loop)
}
boot()
requestAnimationFrame(loop)
