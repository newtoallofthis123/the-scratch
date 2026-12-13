// All positions are in 640 x 360 glass coordinates. A platform is a one-way line.
const DT = 1 / 120,
  clamp = (n, a, b) => Math.max(a, Math.min(b, n)),
  wave = (t, T) => (1 - Math.cos((t * 2 * Math.PI) / T)) / 2
const names = [
  'localhost',
  'The gap',
  'frnk',
  'Trove',
  'Keepsake',
  'TARDIS',
  '~/Projects',
  'Migration Assistant',
  'Clean Up',
  'Force Quit',
  'Erase All Content and Settings',
]
const hints = [
  'Move ← →    Hold Space to jump    Aim + X to dash    Reach home',
  'Miss a dash? Stand on its scratch next time. Hold C to clear.',
  'Ride the terminal up. Jump before it closes.',
  'Jump from a rising wave for extra height.',
  'Watch the cursor. Your scratches stay when photos move.',
  'Press Z midair to swap desktops. Land on solid windows.',
  'Run downhill for speed. Cross before the gap shuts.',
  'The cursor takes the last window. The glass stays.',
  'Stay outside the selection when it snaps shut. Survive 3.',
  'Stand on a red window to bait the cursor. Jump clear at LOCK.',
  'Climb the scratches. Stay above the eraser.',
]
function slab(id, x, y, w, name = 'frnk', extra = {}) {
  return { id: String(id), x, y, w, h: Math.min(54, Math.round(w * 0.53)), name, dy: 0, ...extra }
}
function mark(id, x, y, x2, y2, extra = {}) {
  if (x > x2) return mark(id, x2, y2, x, y, extra)
  if (x2 - x < 24) {
    x -= 12
    x2 += 12
    y = y2
  }
  return slab(id, x, y, x2 - x, 'glass', { dy: y2 - y, ...extra })
}
const roof = (a, x) => a.y + a.dy * clamp((x - a.x) / a.w, 0, 1)
const climbX = [
  66, 183, 325, 457, 546, 407, 267, 130, 55, 187, 341, 476, 548, 408, 270, 142, 54, 190, 323,
]
function echoes(history) {
  return history.map((e, i) => {
    const u = ((i + 0.5) / history.length) * (climbX.length - 1),
      j = Math.floor(u)
    const x = clamp(climbX[j] + (climbX[j + 1] - climbX[j]) * (u - j) + (e.x - 320) * 0.36, 18, 544)
    return mark(
      'echo' + i,
      x,
      300 - u * 57,
      x + (e.chip ? 5 : clamp(e.w, 32, 80)),
      300 - u * 57 + e.dy * 0.45,
      {
        chip: e.chip,
        echo: true,
        off:
          e.chip ||
          Math.floor((i * 24) / history.length) === Math.floor(((i - 1) * 24) / history.length),
      },
    )
  })
}
function layout(s) {
  const n = s.n,
    t = s.tick * DT,
    b = [],
    add = (...v) => b.push(slab(b.length, ...v))
  const start = (x = 16, y = 298, w = 110) => add(x, y, w, 'localhost')
  const end = (x = 530, y = 108) => add(x, y, 96, 'transfer', { exit: true })
  switch (n) {
    case 0:
      start()
      add(162, 245, 102, 'frnk')
      add(321, 195, 89, 'trove')
      end(515, 146)
      break
    case 1:
      start()
      add(264, 244, 84, 'frnk')
      add(486, 190, 84, 'projects')
      add(302, 129, 67, 'keepsake')
      end(46, 92)
      break
    case 2: {
      start()
      let u = t % 4.8
      add(171, 302 - 134 * clamp((u - 0.6) / 2.35, 0, 1), 91, 'frnk', {
        warn: u > 3.12,
        off: u > 3.86,
      })
      add(359, 142, 74, 'projects')
      end(526, 85)
      break
    }
    case 3:
      start()
      add(159, 278 - 53 * wave(t, 1.875), 90, 'trove', { pulse: true })
      add(335, 170, 81, 'trove')
      add(511, 185 - 44 * wave(t + 0.46, 1.875), 86, 'trove', { pulse: true })
      end(285, 88)
      break
    case 4:
      start()
      add(140 + 117 * wave(t, 3.3), 245, 75, 'keepsake', { drag: true })
      add(408, 198, 78, 'keepsake')
      add(500 - 172 * wave(t + 0.6, 3.6), 132, 72, 'keepsake', { drag: true })
      end(193, 85)
      break
    case 5:
      start()
      add(187, 244, 74, 'tardis', { plane: 1 })
      add(373, 201, 76, 'tardis', { plane: 0 })
      add(517, 146, 71, 'tardis', { plane: 1 })
      add(332, 90, 74, 'tardis', { plane: 0 })
      end(99, 70)
      for (const a of b) if (a.plane != null) a.off = a.plane !== s.plane
      break
    case 6:
      start(12, 229, 79)
      b.push(mark(1, 119, 200, 222, 274))
      add(392 + 48 * wave(t, 3.1), 225, 74, 'projects')
      add(509, 162, 64, 'frnk')
      add(341, 112, 62, 'projects')
      end(73, 78)
      break
    case 7:
      start()
      add(215, 256, 68, 'transfer')
      add(401, 213, 69, 'keepsake', { warn: t % 4 > 1.8, off: t % 4 > 2.4 })
      b.push(mark(3, 475, 186, 550, 143))
      add(302, 106, 72, 'projects')
      end(57, 68)
      break
    case 8: {
      start(8, 264, 116)
      let k = s.closed % 2
      for (let i = 0; i < 3; i++)
        add(151 + i * 135, 222 + ((i + k) % 2) * 52, 97, 'projects', {
          next: 222 + ((i + k + 1) % 2) * 52,
        })
      add(553, 264, 78, 'transfer')
      break
    }
    case 9:
      start(8, 285, 94)
      for (let i = 0; i < 3; i++)
        add(135 + i * 147, 227 + (i % 2) * 25, 110, 'frnk', { lock: i, off: s.locks.includes(i) })
      add(559, 306, 73, 'transfer')
      b.push(mark(5, 84, 312, 560, 312))
      break
    case 10:
      climbX.forEach((x, i) =>
        b.push(
          mark(i, x - 41, 300 - i * 57, x + 41, 300 - i * 57 + (i % 2 ? 5 : -5), {
            exit: i === climbX.length - 1,
          }),
        ),
      )
      b.push(...s.echoes)
      break
  }
  return b.concat(s.marks)
}
function gate(s) {
  return s.n === 6 ? { x: 257, w: 22, y: 107 + 160 * wave(s.tick * DT, 2.8) } : null
}
function ballAt(s) {
  return { x: 320 + 250 * Math.cos(s.tick * DT * 1.7), y: 286 + 14 * Math.sin(s.tick * DT * 3.4) }
}
if (typeof module !== 'undefined')
  module.exports = { layout, mark, names, hints, DT, clamp, roof, gate, ballAt, echoes, wave }
