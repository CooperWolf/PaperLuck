const E = require('../economy.js')
let seed = 117
function rng() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
  return seed / 4294967296
}
// Measure gross prizes against the replacement price. Unlocks are paid separately once per theme per run.
const banks = [0, 0, 0, 0, 0, 0, 0, 10, 10, 24, 24, 40, 40, 52, 52]
function samples(i, level, bank, size = 25) {
  const s = E.start(undefined, bank)
  s.top = i
  s.boxes[i].level = level
  const price = E.refill(s, i, size)
  let covered = 0,
    gross = 0
  const n = 10000
  for (let j = 0; j < n; j++) {
    s.cash = price
    if (!E.open(s, i, size)) throw Error('Sample purchase failed')
    for (let k = 0; k < E.capacity(s.boxes[i]); k++) E.draw(s, rng)
    gross += s.cash
    if (s.cash >= price) covered++
  }
  return [Math.round(gross / n), ((100 * covered) / n).toFixed(1) + '%']
}
for (let i = 0; i < 15; i++) {
  const bank = banks[i]
  console.log(
    'Box',
    i + 1,
    'bank',
    bank,
    'price',
    E.refills[i],
    'mean, covered',
    ...samples(i, 1, bank),
    'max level',
    ...samples(i, 5, bank),
  )
}
const order = E.guide
const forever = 'starter binder ink speed magnet ink purse speed magnet ink charm charm purse purse'.split(
  ' ',
)
// Charge the entire load and tear time at the start of each automatic batch.
// Upgrades bought mid-batch apply on the following cycle.
function cycle(s, style) {
  const width = E.batchSize(s)
  const seconds = E.cycleTime(s, width)
  if (!s.u.press || width / seconds < style.min) return { count: 1, time: 1 / style.min }
  return { count: width, time: seconds }
}
function sim(log, style) {
  const prefs = { size: style.size, smaller: true }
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
    E.open(s, 0)
    let pending = 0
    while (t < 1e5) {
      if (!pending) {
        const { count, time } = cycle(s, style)
        t += time
        pending = count
      }
      pending--
      t += style.pause
      let { win, bonus, complete } = E.draw(s, rng)
      if (s.u.split) E.autoPay(s, win + bonus, prefs)
      else E.pay(s, s.cash - E.refill(s))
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
      if (complete) {
        const before = s.i
        if (!E.restock(s, prefs)) {
          while (s.cash < E.refill(s, 0, 25)) {
            E.takeFree(s)
            t += 1
            while (E.remaining(s)) {
              const { count, time } = cycle(s, style)
              t += time + style.pause * count
              for (let j = 0; j < count; j++) E.draw(s, rng)
            }
          }
          for (let i = s.top; i >= 0; i--) if (E.open(s, i, 25)) break
        }
        if (s.i > before) {
          arr.push(Math.round((t - prev) / 60))
          prev = t
        }
      }
      if (
        !pending &&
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
const strategies = [
  { min: 0.55, pause: 0, wait: 1 },
  { min: 0.55, pause: 0.04, wait: 1 },
  { min: 1, pause: 0, wait: 1.1 },
  { min: 0.45, pause: 0, wait: 0.95 },
  { min: 0.55, pause: 0, wait: 1, targets: [13, 31, 52] },
]
for (const size of [25, 50, 100])
  for (const base of strategies) {
    const style = { ...base, size }
    let a = Array.from({ length: 50 }, (_, i) => sim(i === 0, style)).sort((a, b) => a[0] - b[0])
    if (a.some(([minutes]) => minutes >= 99999)) throw Error('Unfinished campaign')
    console.log('RESULT', JSON.stringify(style), a[5], a[25], a[44])
  }

// Independently sample the free-card recovery path from zero cash.
seed = 19
const recovery = Array.from({ length: 10000 }, () => {
  const s = E.start()
  s.cash = 0
  let count = 0
  while (s.cash < E.refill(s, 0, 25)) {
    if (!E.takeFree(s) || ++count > 80) throw Error('Unable to recover starter cost')
    while (E.remaining(s)) E.draw(s, rng)
  }
  return count
}).sort((a, b) => a - b)
console.log(
  'Free singles from $0 to starter price (p10, median, p90)',
  recovery[1000],
  recovery[5000],
  recovery[8999],
)

// Keep these additional draws after the campaign tests so the original seeds stay comparable.
for (let i = 0; i < banks.length; i++) {
  const state = E.start()
  console.log(
    'Bulk',
    i + 1,
    ...[50, 100].flatMap((size) => [E.refill(state, i, size), ...samples(i, 1, banks[i], size)]),
  )
}
