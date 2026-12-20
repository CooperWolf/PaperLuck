const E = require('../economy.js')
let seed = 117
function rng() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
  return seed / 4294967296
}
for (let i = 0; i < 15; i++) {
  let s = E.start()
  s.i = i
  for (let j = 0; j < 100000; j++) E.draw(s, rng)
  console.log(i + 1, 'ev', s.cash / 1e5, 'to next', Math.round(((E.prices[i + 1] || E.debt) / s.cash) * 1e5))
}
const order = E.guide
const forever = 'starter binder ink speed magnet ink purse speed magnet ink charm charm purse purse'.split(
  ' ',
)
function sim(log, style) {
  let elapsed = 0,
    bank = 0,
    sp = 0,
    f = E.levels(E.tree),
    fi = 0
  for (let run = 0; run < 8; run++) {
    let s = E.start(f, bank),
      t = 0,
      idx = 0,
      arr = [],
      prev = 0
    const owned = { ...s.u }
    while (t < 1e5) {
      t += style.pause + 1 / Math.max(style.min, E.rate(s))
      let { win, bonus, complete } = E.draw(s, rng)
      E.pay(s, s.top === 14 ? s.cash : !s.u.split ? s.cash : 0.2 * (win + bonus))
      if (s.paid === E.debt && s.boxes[14].clears) break
      while (idx < order.length) {
        const k = order[idx],
          p = E.costs[k][s.u[k]]
        if (owned[k]) {
          owned[k]--
          idx++
          continue
        }
        if (!p) {
          idx++
          continue
        }
        if (s.rt < p) break
        s.rt -= p
        s.u[k]++
        idx++
      }
      if (complete && s.i < 14 && E.open(s, s.i + 1)) {
        arr.push(Math.round((t - prev) / 60))
        prev = t
      }
      if (
        run < (style.targets || E.marks).length &&
        s.gems + bank >= (style.targets || E.marks)[run] * style.wait
      )
        break
    }
    elapsed += t
    if (log)
      console.log(
        run + 1,
        Math.round(t / 60),
        s.done,
        s.top + 1,
        s.gems,
        s.earned,
        arr.join(' '),
        Math.round(s.paid),
      )
    if (s.paid === E.debt && s.boxes[14].clears) return [elapsed / 60, run]
    sp += s.gems
    bank += s.gems
    while (fi < forever.length) {
      let k = forever[fi],
        cost = E.tree[k][f[k]]
      if (cost > sp) break
      sp -= cost
      f[k]++
      fi++
    }
  }
  return [99999, 8]
}
for (let style of [
  { min: 0.55, pause: 0, wait: 1 },
  { min: 0.55, pause: 0.04, wait: 1 },
  { min: 1, pause: 0, wait: 1.1 },
  { min: 0.45, pause: 0, wait: 0.95 },
  { min: 0.55, pause: 0, wait: 1, targets: [13, 31, 52] },
]) {
  let a = Array.from({ length: 50 }, (_, i) => sim(i === 0, style)).sort((a, b) => a[0] - b[0])
  console.log(style, a[5], a[25], a[44])
}
