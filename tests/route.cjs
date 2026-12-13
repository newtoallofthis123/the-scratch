const { room, advance, climbX, names, roof, deathMark } = require('./engine.cjs')
const assert = require('node:assert/strict')
function run(n, history = [], verbose = false) {
  const s = room(n, history),
    record = []
  function step(x = 0, jump = false, dash = false, y = 0, swap = false) {
    if (s.won || s.dead) return
    const input = { x, jump, dash, y, held: true, swap }
    record.push(input)
    advance(s, input)
  }
  function wait(t) {
    for (let i = 0; i < t; i++) step()
  }
  function walk(x) {
    for (let t = 0; t < 100 && !s.dead && !s.won && Math.abs(s.p.x - x) > 2; t++)
      step(Math.sign(x - s.p.x))
  }
  function hop(i, dashTime = -1, dy = 0, swap = false, offset = 0) {
    const dest = s.platforms[i]
    for (let t = 0; t < 220 && !s.dead && !s.won; t++) {
      const goal = dest.x + dest.w / 2 + offset
      const diff = goal - s.p.x
      step(Math.abs(diff) < 5 ? 0 : Math.sign(diff), t === 0, t === dashTime, dy, swap && t === 17)
      if (s.p.ground != null && t > 5) break
    }
    if (verbose)
      console.log(i, s.tick, Math.round(s.p.x), Math.round(s.p.y), s.p.ground, s.dead || '')
  }
  switch (n) {
    case 0:
      walk(97)
      hop(1)
      walk(239)
      hop(2, 39)
      walk(382)
      hop(3, 40)
      break
    case 1:
      walk(109)
      hop(1, 39)
      walk(327)
      hop(2, 35)
      walk(505)
      hop(3, 35)
      walk(314)
      hop(4, 41)
      break
    case 2:
      walk(89)
      hop(1, 36)
      wait(228)
      hop(2, 34)
      hop(3, 38)
      break
    case 3:
      walk(99)
      hop(1)
      hop(2, 37)
      hop(3, 32)
      walk(518)
      hop(4, 42)
      break
    case 4:
      walk(101)
      hop(1, 42)
      hop(2, 40)
      hop(3, -1, 0, false, 55)
      wait(300)
      hop(4, 38)
      break
    case 5:
      walk(97)
      hop(1, 41, 0, true)
      hop(2, 40, 0, true)
      hop(3, 41, 0, true)
      hop(4, 40, 0, true)
      walk(343)
      hop(5, 40)
      break
    case 6:
      walk(74)
      hop(1)
      wait(147)
      walk(196)
      hop(2, 37)
      walk(465)
      hop(3)
      hop(4, 40)
      walk(350)
      hop(5, 38)
      break
    case 7:
      walk(110)
      hop(1, 41)
      hop(2, 41)
      hop(3)
      hop(4, 39)
      walk(312)
      hop(5, 40)
      break
    case 8:
      for (let i = 0; i < 3; i++) {
        while (!s.attack && !s.dead && !s.won) step()
        hop(i % 2 ? 0 : 1, 37)
        while (s.attack && !s.dead) step()
      }
      break
    case 9:
      walk(90)
      hop(1, 36)
      wait(36)
      hop(2, 38)
      wait(74)
      hop(3, 37)
      wait(78)
      hop(4, 35)
      wait(160)
      break
    case 10:
      for (let i = 1; i < climbX.length; i++) hop(i, Math.abs(climbX[i] - s.p.x) > 110 ? 40 : -1)
      break
  }
  const exit = s.platforms.find((a) => a.exit)
  if (exit && exit.id === s.p.ground) walk(exit.x + exit.w / 2)
  return { s, record }
}
if (require.main === module) {
  let fail = 0
  for (let n = 0; n < 11; n++) {
    const { s, record } = run(n, [], process.argv[2] == n)
    console.log(n, names[n], s.won ? 'PASS' : 'FAIL', s.dead || s.p.ground, s.tick, s.closed)
    if (!s.won) fail++
  }
  process.exitCode = fail
}
module.exports = run
