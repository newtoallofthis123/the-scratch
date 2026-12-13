const assert = require('node:assert/strict'),
  { room, advance, deathMark, layout, roof } = require('./engine.cjs'),
  run = require('./route.cjs')
const routes = Array.from({ length: 11 }, (_, i) => run(i))
routes.forEach(({ s }, i) => assert(s.won, 'unbeatable ' + i))
let s = room(1)
for (let i = 0; i < 5; i++) {
  s = room(1, [], s.marks)
  for (let j = 0; j < 240 && !s.dead; j++) advance(s, { x: 1, dash: j === 10 + i * 9 })
  assert(s.dead)
  const a = deathMark(s)
  assert(!a.chip)
  assert.equal(s.marks.length, Math.min(i + 1, 3))
}
let next = room(1, [], s.marks)
for (let i = 0; i < 200 && !next.dead; i++) advance(next, { x: -1 })
assert(deathMark(next).chip)
assert.equal(next.marks.length, 3)
next = room(1, [], s.marks)
for (let i = 0; i < 85; i++) advance(next, { clear: true })
assert(!next.marks.length)
const history = Array.from({ length: 400 }, (_, i) => ({
  x: (i * 31) % 620,
  w: 90,
  dy: (i % 3) * 50 - 50,
  chip: i % 7 === 1,
}))
const crowded = room(10, history)
assert.equal(crowded.echoes.length, 400)
assert(crowded.echoes.filter((a) => !a.off).length <= 24)
for (const input of routes[10].record) advance(crowded, { ...input, ignore: true })
assert(crowded.won)
console.log('400 marks:', crowded.won, crowded.p.y)
for (const i of [8, 9, 10]) {
  const b = room(i)
  for (let j = 0; j < 2400 && !b.dead; j++) advance(b, i === 9 ? { x: j < 116 ? 1 : 0 } : {})
  assert(b.dead, 'idle in ' + i)
}
console.log('11 clean routes, scratch limit, clear, chips and boss hazards passed')
// Optional page must be reachable with ordinary controller input.
const hidden = room(0)
for (const k of routes[0].record) {
  advance(hidden, k)
  if (hidden.p.ground === '2') break
}
for (let i = 0; i < 80 && !hidden.secret; i++)
  advance(hidden, { x: -1, y: -1, jump: i === 0, dash: i === 9, held: true })
assert(hidden.secret)
// A dash over the first gap in room two followed by a miss becomes solid.
let failed = room(1)
for (let i = 0; i < 300 && !failed.dead; i++) advance(failed, { x: i < 72 ? 1 : 0, dash: i === 38 })
assert(failed.dead)
deathMark(failed)
let retry = room(1, [], failed.marks)
for (let i = 0; i < 100 && !retry.p.ground?.startsWith('m'); i++) advance(retry, { x: 1 })
assert.equal(retry.p.ground, 'm0')
assert(retry.p.ready)
// The base climb is still playable with a different death distribution.
for (const n of [1, 3, 20, 1000]) {
  const climb = room(
    10,
    Array.from({ length: n }, (_, j) => history[j % 400]),
  )
  for (const k of routes[10].record) advance(climb, { ...k, ignore: true })
  assert(climb.won)
}
console.log('Secret, solid dash, refill and extra history sizes passed')
