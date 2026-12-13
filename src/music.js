/* The Scratch: sound.js
 * Monsoon night. A soft looping Rhodes, distant rain and thunder, gentle game sounds.
 * Pure Web Audio, no dependencies, no network.
 *
 *   sound('start')   create/resume audio; call from a keyboard gesture
 *   sound('jump' | 'dash' | 'land' | 'collect' | 'win' | 'reset')
 *   sound('mute')    toggle; returns the new muted state
 */
;(function () {
  'use strict'

  const MASTER = 0.85
  const RAIN = 0.42
  const BPM = 64
  const EIGHTH = 30 / BPM
  const LOOKAHEAD = 0.3

  // Fmaj9, Am9, Dm9, Bbmaj9: two bars each, an eight-bar loop.
  const PROG = [
    { bass: 41, chord: [57, 64, 67, 72], scale: [67, 69, 72, 74, 76, 79] },
    { bass: 45, chord: [55, 59, 60, 64], scale: [67, 69, 71, 72, 76, 79] },
    { bass: 38, chord: [53, 57, 60, 64], scale: [65, 69, 72, 74, 76, 77] },
    { bass: 34, chord: [57, 60, 62, 65], scale: [65, 67, 69, 72, 74, 77] },
  ]

  let ctx = null
  let muted = false
  let running = false
  let suspendTimer = 0
  let master, musicIn, musicDuck, musicFade, rainBus, sfxBus, revIn, noise

  let step = 0,
    nextT = 0,
    loopN = 0,
    melIdx = 2
  let nextDrop = 0,
    nextThunder = 0
  let curChord = PROG[0]
  let lastLand = 0,
    lastCollect = -10,
    combo = 0

  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12)
  const rand = (a, b) => a + Math.random() * (b - a)
  const pick = (a) => a[(Math.random() * a.length) | 0]
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v))

  // ---------- helpers ----------

  function cleanup(src, nodes) {
    src.onended = () => {
      try {
        src.disconnect()
        nodes.forEach((n) => n.disconnect())
      } catch (e) {
        /* already gone */
      }
    }
  }

  function gain(v) {
    const g = ctx.createGain()
    g.gain.value = v
    return g
  }

  function filter(type, freq, q) {
    const f = ctx.createBiquadFilter()
    f.type = type
    f.frequency.value = freq
    f.Q.value = q == null ? 0.707 : q
    return f
  }

  function panner(v) {
    if (ctx.createStereoPanner) {
      const p = ctx.createStereoPanner()
      p.pan.value = v || 0
      return p
    }
    return ctx.createGain() // very old Safari: mono is fine
  }

  function noiseSrc() {
    const s = ctx.createBufferSource()
    s.buffer = noise
    s.loop = true
    s.loopEnd = noise.__loopEnd
    return s
  }

  // Pink noise, crossfaded so the loop point is seamless.
  function makeNoise(seconds) {
    const sr = ctx.sampleRate
    const len = Math.floor(sr * seconds)
    const fade = Math.floor(sr * 0.05)
    const buf = ctx.createBuffer(2, len, sr)
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c)
      let b0 = 0,
        b1 = 0,
        b2 = 0,
        b3 = 0,
        b4 = 0,
        b5 = 0,
        b6 = 0
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1
        b0 = 0.99886 * b0 + w * 0.0555179
        b1 = 0.99332 * b1 + w * 0.0750759
        b2 = 0.969 * b2 + w * 0.153852
        b3 = 0.8665 * b3 + w * 0.3104856
        b4 = 0.55 * b4 + w * 0.5329522
        b5 = -0.7616 * b5 - w * 0.016898
        d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11
        b6 = w * 0.115926
      }
      for (let i = 0; i < fade; i++) {
        const k = i / fade
        d[i] = d[i] * k + d[len - fade + i] * (1 - k)
      }
    }
    buf.__loopEnd = (len - fade) / sr
    return buf
  }

  // Dark, soft room: noise that loses its highs as it decays.
  function makeImpulse(sec, decay) {
    const sr = ctx.sampleRate
    const len = Math.floor(sr * sec)
    const pre = Math.floor(sr * 0.018)
    const buf = ctx.createBuffer(2, len, sr)
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c)
      let lp = 0
      for (let i = pre; i < len; i++) {
        const t = (i - pre) / (len - pre)
        lp += (Math.random() * 2 - 1 - lp) * (0.55 - 0.45 * t)
        d[i] = lp * Math.pow(1 - t, decay)
      }
    }
    return buf
  }

  // ---------- graph ----------

  function init() {
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return false
    ctx = new AC()
    noise = makeNoise(6)

    master = gain(muted ? 0 : MASTER)
    const comp = ctx.createDynamicsCompressor()
    comp.threshold.value = -20
    comp.knee.value = 18
    comp.ratio.value = 3
    comp.attack.value = 0.01
    comp.release.value = 0.25
    master.connect(comp).connect(ctx.destination)
    // Meter only on request. This also lets the smoke test check for silent output.
    if (location.pathname.endsWith('/test.html')) {
      const meter = ctx.createAnalyser()
      comp.connect(meter)
      window.readMeter = () => {
        const a = new Float32Array(meter.fftSize)
        meter.getFloatTimeDomainData(a)
        return { state: ctx.state, peak: Math.max(...a) }
      }
    }

    const rev = ctx.createConvolver()
    rev.buffer = makeImpulse(4.2, 2.6)
    revIn = gain(1)
    revIn.connect(rev).connect(gain(0.55)).connect(master)

    // Music: tape wobble -> stereo tremolo -> warm lowpass -> duck -> fade.
    musicIn = gain(1)
    const wow = ctx.createDelay(0.05)
    wow.delayTime.value = 0.012
    const wowLfo = ctx.createOscillator()
    wowLfo.frequency.value = 0.37
    const wowDepth = gain(0.0007)
    wowLfo.connect(wowDepth).connect(wow.delayTime)
    wowLfo.start()

    const trem = panner(0)
    if (trem.pan) {
      const tremLfo = ctx.createOscillator()
      tremLfo.frequency.value = 3.1
      const tremDepth = gain(0.32)
      tremLfo.connect(tremDepth).connect(trem.pan)
      tremLfo.start()
    }
    const warm = filter('lowpass', 3000, 0.5)
    musicDuck = gain(1)
    musicFade = gain(0)
    musicIn
      .connect(wow)
      .connect(trem)
      .connect(warm)
      .connect(musicDuck)
      .connect(musicFade)
      .connect(master)
    musicFade.connect(gain(0.4)).connect(revIn)

    // Rain: a hissing bed, a low roof rumble, both breathing in slow gusts.
    rainBus = gain(0)
    rainBus.connect(master)
    rainBus.connect(gain(0.22)).connect(revIn)

    const bed = noiseSrc()
    const bedHp = filter('highpass', 500)
    const bedLp = filter('lowpass', 3400, 0.4)
    const bedG = gain(0.42)
    bed.connect(bedHp).connect(bedLp).connect(bedG).connect(rainBus)

    const rum = noiseSrc()
    const rumLp = filter('lowpass', 420, 0.5)
    const rumG = gain(0.32)
    rum.connect(rumLp).connect(rumG).connect(rainBus)

    const gust = ctx.createOscillator()
    gust.frequency.value = 0.047
    gust.connect(gain(0.12)).connect(bedG.gain)
    const gust2 = ctx.createOscillator()
    gust2.frequency.value = 0.031
    gust2.connect(gain(700)).connect(bedLp.frequency)
    gust.start()
    gust2.start()
    bed.start(0, 0)
    rum.start(0, noise.__loopEnd * 0.5)

    sfxBus = gain(0.8)
    sfxBus.connect(master)
    sfxBus.connect(gain(0.2)).connect(revIn)

    document.addEventListener('visibilitychange', () => {
      if (!ctx) return
      if (document.hidden) ctx.suspend()
      else if (!muted) ctx.resume()
    })
    return true
  }

  // ---------- instruments ----------

  // FM electric piano: 1:1 body that mellows, 14:1 tine click on the attack.
  function rhodes(t, midi, vel, dur, out, bright) {
    bright = bright == null ? 1 : bright
    const f = mtof(midi)
    const car = ctx.createOscillator()
    const mod = ctx.createOscillator()
    const tine = ctx.createOscillator()
    const modG = ctx.createGain()
    const tineG = ctx.createGain()
    const amp = ctx.createGain()

    car.frequency.value = f
    car.detune.value = rand(-4, 4)
    mod.frequency.value = f
    tine.frequency.value = f * 14 < ctx.sampleRate / 2.2 ? f * 14 : f * 7

    const dev = f * (0.6 + vel * 2.2) * bright
    modG.gain.setValueAtTime(dev, t)
    modG.gain.setTargetAtTime(dev * 0.12, t, 0.35)
    tineG.gain.setValueAtTime(f * 3 * vel * bright, t)
    tineG.gain.setTargetAtTime(0, t, 0.025)

    const tau = clamp(2.2 - (midi - 36) * 0.03, 0.5, 2.2)
    const peak = vel * 0.2 * (midi > 74 ? 0.75 : 1)
    const end = t + dur
    amp.gain.setValueAtTime(0, t)
    amp.gain.linearRampToValueAtTime(peak, t + 0.006)
    amp.gain.setTargetAtTime(0, t + 0.006, tau)
    amp.gain.setTargetAtTime(0, end, 0.15)

    mod.connect(modG).connect(car.frequency)
    tine.connect(tineG).connect(car.frequency)
    car.connect(amp).connect(out)

    const stop = end + 1
    ;[car, mod, tine].forEach((o) => {
      o.start(t)
      o.stop(stop)
    })
    cleanup(car, [mod, tine, modG, tineG, amp])
  }

  function tone(type, t, f0, f1, glide, a, peak, d, out) {
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    o.type = type
    o.frequency.setValueAtTime(f0, t)
    if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + glide)
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(peak, t + a)
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + d)
    o.connect(g).connect(out || sfxBus)
    o.start(t)
    o.stop(t + a + d + 0.05)
    cleanup(o, [g])
  }

  function whoosh(t, type, f0, f1, q, a, peak, d, pan0, pan1, out) {
    const s = noiseSrc()
    const f = filter(type, f0, q)
    const g = ctx.createGain()
    const p = panner(pan0 || 0)
    f.frequency.setValueAtTime(f0, t)
    f.frequency.exponentialRampToValueAtTime(f1, t + a + d)
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(peak, t + a)
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + d)
    if (p.pan && pan1 != null) p.pan.linearRampToValueAtTime(pan1, t + a + d)
    s.connect(f)
      .connect(g)
      .connect(p)
      .connect(out || sfxBus)
    s.start(t, rand(0, noise.__loopEnd))
    s.stop(t + a + d + 0.05)
    cleanup(s, [f, g, p])
  }

  // ---------- weather ----------

  function drop(t) {
    if (Math.random() < 0.1) {
      // A close drip into a puddle: a tiny rising chirp.
      const f = rand(650, 1300)
      const o = ctx.createOscillator()
      const g = ctx.createGain()
      const p = panner(rand(-0.8, 0.8))
      o.frequency.setValueAtTime(f, t)
      o.frequency.exponentialRampToValueAtTime(f * rand(1.6, 2.2), t + 0.05)
      g.gain.setValueAtTime(0, t)
      g.gain.linearRampToValueAtTime(rand(0.012, 0.03), t + 0.003)
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07)
      o.connect(g).connect(p).connect(rainBus)
      o.start(t)
      o.stop(t + 0.1)
      cleanup(o, [g, p])
    } else {
      // Far drops on leaves and tin: short bandpassed ticks.
      whoosh(
        t,
        'bandpass',
        rand(1800, 5200),
        rand(1500, 4000),
        rand(3, 7),
        0.002,
        rand(0.03, 0.09),
        rand(0.02, 0.05),
        rand(-0.9, 0.9),
        null,
        rainBus,
      )
    }
  }

  function thunder(t) {
    const s = noiseSrc()
    const lp = filter('lowpass', 90, 0.5)
    const g = ctx.createGain()
    const peak = rand(0.45, 0.85)
    const swell = rand(0.9, 1.7)
    lp.frequency.setValueAtTime(90, t)
    lp.frequency.linearRampToValueAtTime(rand(180, 260), t + swell)
    lp.frequency.setTargetAtTime(70, t + swell + 0.3, 2)
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(peak * 0.35, t + 0.35)
    g.gain.linearRampToValueAtTime(peak, t + swell)
    g.gain.setTargetAtTime(0, t + swell + 0.3, rand(1.6, 2.8))
    s.connect(lp).connect(g)
    g.connect(master)
    g.connect(revIn)
    s.start(t, rand(0, noise.__loopEnd))
    s.stop(t + 14)
    cleanup(s, [lp, g])
  }

  // ---------- sequencer ----------

  function playStep(s, t) {
    const bar = s >> 3
    const e = s & 7
    const ch = PROG[bar >> 1]
    const second = bar & 1
    const breathe = loopN % 4 === 3 // every fourth loop: chords only
    const h = () => t + rand(-0.006, 0.014)

    if (!second && e === 0) {
      curChord = ch
      rhodes(t, ch.bass, rand(0.45, 0.52), EIGHTH * 14, musicIn, 0.55)
      ch.chord.forEach((m, i) =>
        rhodes(t + 0.035 + i * 0.05 + rand(0, 0.012), m, rand(0.24, 0.32), EIGHTH * 7.5, musicIn),
      )
    }
    const intensity = window.scoreMode || 0
    if (intensity) {
      const note = ch.chord[[0, 1, 2, 1, 3, 1, 2, 1][e]]
      rhodes(t, note + 12, 0.15, 0.36, musicIn, true)
      if (intensity === 2) {
        const f = 440 * 2 ** ((ch.bass - 69) / 12)
        tone('triangle', t, f, f, 0.015, 0.01, 0.24, 0.32, musicIn)
        tone('sine', t, 141, 44, 0.09, 0.003, 0.39, 0.19, musicIn)
        if (e % 2) whoosh(t, 'bandpass', 2400, 860, 1.5, 0.003, 0.13, 0.16, -0.2, 0.15, musicIn)
        for (let j = 0; j < 2; j++)
          whoosh(
            t + (j * EIGHTH) / 2,
            'highpass',
            7000,
            5500,
            1,
            0.003,
            0.055,
            0.07,
            0.1,
            0.15,
            musicIn,
          )
      }
    }
    if (breathe) return

    if (!second && e === 5)
      rhodes(h(), pick(ch.chord.slice(1)) + 12, rand(0.14, 0.2), EIGHTH * 4, musicIn)
    if (second && e === 2) {
      rhodes(h(), ch.chord[1], rand(0.14, 0.18), EIGHTH * 5, musicIn)
      rhodes(h() + 0.045, ch.chord[2], rand(0.12, 0.16), EIGHTH * 5, musicIn)
    }
    if (second && e === 6) rhodes(h(), ch.bass + 12, 0.16, EIGHTH * 2, musicIn, 0.5)

    if (loopN > 0) {
      const chance = e === 3 || e === 6 ? 0.3 : second && e === 4 ? 0.45 : 0
      if (Math.random() < chance) {
        melIdx = clamp(melIdx + pick([-1, -1, 1, 1, 0, 2, -2]), 0, ch.scale.length - 1)
        rhodes(h(), ch.scale[melIdx], rand(0.2, 0.27), EIGHTH * rand(3, 6), musicIn)
      }
    }
  }

  function tick() {
    const now = ctx.currentTime
    if (nextT < now - 0.2) nextT = now + 0.05 // recovered from a stall
    while (nextT < now + LOOKAHEAD) {
      playStep(step, nextT)
      nextT += EIGHTH
      step = (step + 1) % 64
      if (step === 0) loopN++
    }
    if (nextDrop < now) nextDrop = now
    while (nextDrop < now + LOOKAHEAD) {
      drop(nextDrop)
      nextDrop += -Math.log(1 - Math.random()) / 7
    }
    if (now >= nextThunder) {
      thunder(now + 0.1)
      nextThunder = now + rand(35, 85)
    }
  }

  // ---------- game sounds ----------

  const SFX = {
    crest(t) {
      rhodes(t, curChord.chord[1] + 12, 0.26, 0.6, musicIn, true)
      rhodes(t + 0.07, curChord.chord[2] + 12, 0.18, 0.43, musicIn)
    },
    jump(t) {
      const k = rand(0.97, 1.03)
      tone('sine', t, 260 * k, 560 * k, 0.11, 0.008, 0.2, 0.2)
      tone('triangle', t, 520 * k, 1120 * k, 0.11, 0.008, 0.035, 0.12)
      whoosh(t, 'bandpass', 2400, 4200, 1.5, 0.01, 0.03, 0.08)
    },

    dash(t) {
      const dir = Math.random() < 0.5 ? -1 : 1
      whoosh(t, 'bandpass', 500, 3200, 1.4, 0.03, 0.26, 0.28, -0.5 * dir, 0.5 * dir)
      tone('sine', t, 180, 70, 0.25, 0.01, 0.1, 0.25)
    },

    land(t) {
      if (t - lastLand < 0.07) return
      lastLand = t
      tone('sine', t, 150, 50, 0.1, 0.004, 0.3, 0.16)
      whoosh(t, 'lowpass', 700, 300, 0.7, 0.003, 0.09, 0.07)
      whoosh(t + 0.01, 'bandpass', 1900, 1200, 1.2, 0.006, 0.04, 0.12, rand(-0.3, 0.3)) // puddle
    },

    collect(t) {
      combo = t - lastCollect < 1.2 ? combo + 1 : 0
      lastCollect = t
      const sc = curChord.scale
      const n = Math.min(sc[combo % sc.length] + 12 * Math.floor(combo / sc.length) + 12, 96)
      rhodes(t, n, 0.5, 0.5, sfxBus, 1.3)
      rhodes(t + 0.075, Math.min(n + 7, 100), 0.3, 0.6, sfxBus, 1.1)
      tone('sine', t, mtof(n) * 2, 0, 0, 0.004, 0.025, 0.4)
    },

    win(t) {
      musicDuck.gain.cancelScheduledValues(t)
      musicDuck.gain.setTargetAtTime(0.4, t, 0.1)
      musicDuck.gain.setTargetAtTime(1, t + 3, 1.2)

      ;[65, 69, 72, 76, 79, 84, 88].forEach((m, i) =>
        rhodes(t + i * 0.075, m, 0.42 - i * 0.025, 2.2, sfxBus, 1.1),
      )

      const lp = filter('lowpass', 400, 0.8)
      const g = ctx.createGain()
      lp.frequency.setValueAtTime(400, t)
      lp.frequency.linearRampToValueAtTime(1800, t + 1.2)
      lp.frequency.setTargetAtTime(500, t + 2.2, 1)
      g.gain.setValueAtTime(0, t)
      g.gain.linearRampToValueAtTime(0.05, t + 0.6)
      g.gain.setTargetAtTime(0, t + 2.5, 0.8)
      lp.connect(g).connect(sfxBus)
      const oscs = []
      ;[53, 57, 60, 64, 69].forEach((m) =>
        [-7, 7].forEach((dt) => {
          const o = ctx.createOscillator()
          o.type = 'sawtooth'
          o.frequency.value = mtof(m)
          o.detune.value = dt
          o.connect(lp)
          o.start(t)
          o.stop(t + 6.5)
          oscs.push(o)
        }),
      )
      oscs[0].onended = () => {
        try {
          oscs.forEach((o) => o.disconnect())
          lp.disconnect()
          g.disconnect()
        } catch (e) {
          /* gone */
        }
      }
    },

    reset(t) {
      const sc = curChord.scale
      ;[sc[5], sc[3], sc[0]].forEach((m, i) =>
        rhodes(t + i * 0.09, m, 0.3 - i * 0.05, 0.5, sfxBus, 0.8),
      )
      whoosh(t, 'lowpass', 3000, 300, 0.7, 0.02, 0.05, 0.35)
      combo = 0
    },
  }

  // ---------- control ----------

  function start() {
    if (!ctx && !init()) return false
    if (muted) {
      ctx.suspend()
    } else if (ctx.state !== 'running') {
      ctx.resume()
    }
    if (running) return true
    running = true

    const t = ctx.currentTime + 0.05
    musicFade.gain.setValueAtTime(0, t)
    musicFade.gain.linearRampToValueAtTime(1, t + 5)
    rainBus.gain.setValueAtTime(0, t)
    rainBus.gain.linearRampToValueAtTime(RAIN, t + 3)

    nextT = t + 0.6
    nextDrop = t
    nextThunder = t + rand(25, 45)
    setInterval(tick, 40)
    tick()
    return true
  }

  function toggleMute() {
    muted = !muted
    if (!ctx) return muted
    clearTimeout(suspendTimer)
    const now = ctx.currentTime
    master.gain.cancelScheduledValues(now)
    master.gain.setValueAtTime(master.gain.value, now)
    if (muted) {
      master.gain.setTargetAtTime(0, now, 0.08)
      suspendTimer = setTimeout(() => {
        if (muted) ctx.suspend()
      }, 500)
    } else {
      if (!document.hidden) ctx.resume()
      master.gain.setTargetAtTime(MASTER, now, 0.15)
    }
    return muted
  }

  window.sound = function sound(name) {
    try {
      if (name === 'start') return start()
      if (name === 'mute') return toggleMute()
      if (!ctx || !running || muted || ctx.state !== 'running') return
      const fn = SFX[name]
      if (fn) fn(ctx.currentTime + 0.005)
    } catch (e) {
      if (location.pathname.endsWith('/test.html')) console.error(e)
    }
  }
})()
