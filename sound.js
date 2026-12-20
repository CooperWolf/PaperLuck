const audio = (() => {
  let ctx,
    bus,
    noise,
    last = 0
  function init() {
    if (!window.AudioContext) return
    if (!ctx) {
      ctx = new AudioContext()
      bus = ctx.createGain()
      bus.connect(ctx.destination)
      noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
      let d = noise.getChannelData(0)
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (0.65 + 0.35 * Math.sin(i / 142))
    }
    if (ctx.state === 'suspended') ctx.resume()
    volume()
  }
  function volume() {
    if (bus) bus.gain.setTargetAtTime(save.mute ? 0 : save.volume, ctx.currentTime, 0.015)
  }
  function tone(hz, dur, amp, at = 0, end = hz, type = 'sine') {
    const o = ctx.createOscillator(),
      g = ctx.createGain(),
      t = ctx.currentTime + at
    o.type = type
    o.frequency.value = hz
    o.frequency.exponentialRampToValueAtTime(end, t + dur)
    g.gain.value = 0
    g.gain.linearRampToValueAtTime(amp, t + 0.006)
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    o.connect(g).connect(bus)
    o.start(t)
    o.stop(t + dur + 0.01)
  }
  function crinkle(hz, dur, amp, rate = 1) {
    const o = ctx.createBufferSource(),
      f = ctx.createBiquadFilter(),
      g = ctx.createGain(),
      t = ctx.currentTime
    o.buffer = noise
    o.playbackRate.value = rate
    f.type = 'bandpass'
    f.frequency.value = hz
    f.Q.value = 0.85
    g.gain.value = amp
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    o.connect(f).connect(g).connect(bus)
    o.start(t, Math.random() * 0.55)
    o.stop(t + dur)
  }
  function tear(p) {
    if (!ctx || save.mute || Math.abs(p - last) < 0.017) return
    last = p
    crinkle(1050 + p * 2050, 0.086, 0.36, 0.65 + p * 0.8)
    crinkle(490 + Math.random() * 660, 0.042, 0.34)
  }
  function fx(kind, auto = false) {
    if (!ctx || save.mute || speed > 4) return
    const v = auto ? 0.38 : 1
    if (kind === 'snap') {
      crinkle(2700, 0.075, 0.56 * v)
      tone(680, 0.09, 0.17 * v, 0, 115, 'triangle')
      return
    }
    if (kind === 'pay') {
      crinkle(660, 0.14, 0.55)
      tone(180, 0.13, 0.49, 0, 62)
      tone(1340, 0.29, 0.12, 0.085)
      tone(1920, 0.23, 0.07, 0.13)
      return
    }
    const notes = {
      win: [523, 659],
      big: [392, 494, 587, 784, 988],
      gem: [659, 988, 1318, 1568, 1976, 2637],
      buy: [440, 659, 880],
      victory: [262, 330, 392, 523, 659, 784, 1047, 1318],
    }[kind]
    notes.forEach((n, j) => {
      let t = j * (kind === 'victory' ? 0.135 : 0.078)
      tone(n, 0.62, 0.13 * v, t)
      tone(n * 2.003, 0.32, 0.036 * v, t)
      tone(n / 2, 0.46, 0.06 * v, t, n / 2, 'triangle')
    })
  }
  return { init, volume, tear, fx }
})()
