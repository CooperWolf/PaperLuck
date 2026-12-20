const assert = require('node:assert/strict')
const E = require('../economy')
const won = () => 0.01,
  miss = () => 0.999
const start = (i) => {
  const s = E.start()
  s.top = s.i = i
  s.cash = E.refill(s, i)
  assert.ok(E.open(s, i))
  return s
}
function pull(s, ...rolls) {
  return E.draw(s, () => rolls.shift() ?? 0.8)
}
let s = start(0)
for (let i = 0; i < 4; i++) assert.equal(E.draw(s, won).win, 2)
assert.equal(E.draw(s, won).win, 7)
s = start(1)
E.draw(s, won)
assert.equal(E.draw(s, won).m, 2)
assert.equal(pull(start(2), 0.9, 0.01).tag, 'Wild')
assert.equal(pull(start(3), 0.01, 0.1).m, 3)
s = start(4)
s.boxes[4].misses = 2
assert.equal(pull(s, 0.9, 0.1).tag, 'Mystery')
s = start(5)
s.boxes[5].count = 49
assert.equal(E.draw(s, miss).win, 300)
s = start(6)
s.boxes[6].count = 6
assert.equal(E.draw(s, won).m, 2)
s = start(7)
E.draw(s, won)
assert.equal(E.draw(s, won).win, 52)
s = start(8)
E.draw(s, miss)
assert.equal(pull(s, 0.39).win, 38 * 31)
assert.equal(s.boxes[8].pot, 0)
assert.equal(pull(start(9), 0.01, 0.51).win, 54 * 40)
s = start(10)
E.draw(s, won)
E.draw(s, won)
assert.equal(E.draw(s, won).m, 4)
s = start(11)
s.boxes[11].count = 2
assert.equal(E.draw(s, won).win, 660)
s = start(12)
s.miss = 2
s.u.pity = 2
assert.equal(E.draw(s, miss).tag, 'Reversal')
s = start(13)
s.boxes[13].wins = 3
assert.equal(E.draw(s, won).k, 1)
assert.equal(E.draw(start(14), won).m, 5)
console.log('PASS all 15 box mechanics')
for (let i = 0; i < 15; i++) {
  s = start(i)
  for (let j = 0; j < E.capacity(s.boxes[i]); j++) E.draw(s, miss)
  assert.equal(s.boxes[i].clears, 1)
  assert.equal(E.remaining(s), 0)
  const empty = structuredClone(s)
  assert.equal(E.draw(s, won), null)
  assert.deepEqual(s, empty)
  E.pay(s, s.cash)
  assert.equal(E.open(s, i), false)
  assert.equal(E.restock(s), false)
  assert.equal(E.remaining(s), 0)
  const stock = structuredClone(s.boxes)
  for (let j = 0; j < 80; j++) {
    assert.ok(E.takeFree(s))
    assert.equal(E.remaining(s), 1)
    assert.equal(E.takeFree(s), false)
    assert.equal(E.draw(s, miss).win, 0)
    assert.equal(E.open(s, 0), false)
    assert.equal(E.takeFree(s), false)
    assert.equal(E.nextOdds(s)[5][0].chance, 0)
    const second = E.draw(s, won)
    assert.equal(second.win, 1)
    assert.equal(second.complete, false)
    assert.equal(second.bonus, 0)
    assert.equal(E.restock(s), false)
    assert.equal(E.draw(s, won), null)
  }
  assert.deepEqual(s.boxes, stock)
  assert.equal(s.cash, E.refill(s, 0))
  assert.ok(E.open(s, 0, 25))
  assert.equal(s.cash, 0)
  assert.equal(s.free.active, false)
  assert.ok(E.draw(s, won).win > 0)
  assert.equal(E.takeFree(s), false)
}
s = start(14)
s.bank = 50
s.u.value = 5
s.u.bonus = 3
s.u.combo = 2
s.streak = 6
s.cash = 100
assert.ok(E.takeFree(s))
assert.deepEqual(
  E.nextOdds(s).map((a) => a[0].chance),
  [0.4, 0.2, 0.08, 0.04, 0.01, 0.27],
)
for (let i = 0; i < 2; i++) assert.equal(pull(s, 0.725).win, 5)
assert.equal(s.free.gross, 10)
assert.equal(E.autoPay(s, 10), 0)
assert.equal(s.cash, 110)
assert.equal(s.streak, 6)
assert.equal(s.boxes[14].clears, 0)
assert.ok(E.open(s, 14))
assert.equal(E.remaining(s), 25)
console.log('PASS free singles, fixed prizes, guaranteed recovery from zero and paid inventory isolation')
s = E.start()
assert.equal(E.draw(s), null)
assert.ok(E.open(s, 0))
assert.equal(s.cash, 0)
E.draw(s, won)
s.cash = E.price(s, 1)
assert.ok(E.unlock(s, 1))
assert.equal(E.remaining(s), 25)
assert.equal(E.open(s, 1), false)
E.draw(s, miss)
assert.equal(E.open(s, 1), false)
E.draw(s, miss)
assert.ok(E.open(s, 1))
assert.equal(s.cash, 0)
assert.ok(E.open(s, 0))
assert.equal(E.remaining(s), 24)
assert.ok(E.open(s, 1))
assert.equal(E.remaining(s), 25)
assert.equal(E.levelUp(s), false)
s.rt = 10
const previous = E.matchChance(s)
for (let i = 0; i < 4; i++) assert.ok(E.levelUp(s))
assert.equal(s.rt, 0)
assert.equal(E.levelUp(s), false)
assert.equal(E.matchChance(s), previous + 16)
assert.equal(E.matchChance(s, 0), 46)
assert.equal(E.draw(s, () => 0.6).k >= 0, true)
assert.equal(E.draw(start(1), () => 0.6).k, -1)
assert.equal(E.start().boxes[1].level, 1)
s = start(0)
s.boxes[0].count = E.capacity(s.boxes[0])
s.cash = 100
assert.equal(E.autoPay(s, 500), 20)
assert.equal(s.cash, 80)
assert.ok(E.restock(s))
assert.equal(s.cash, 0)
assert.equal(E.restock(s), false)
s.boxes[0].count = E.capacity(s.boxes[0])
s.cash = 310
assert.ok(E.restock(s))
assert.equal(s.i, 1)
assert.equal(s.cash, 80)
s = start(14)
s.cash = E.debt + E.refill(s)
assert.equal(E.autoPay(s, 10000), E.debt)
assert.equal(s.cash, E.refill(s))
s = start(14)
s.cash = E.debt
s.boxes[14].clears = 1
assert.equal(E.autoPay(s, 1000), E.debt)
assert.equal(s.cash, 0)
s = start(0)
s.cash = 10000
assert.equal(E.pay(s, -500), 0)
assert.equal(E.pay(s, NaN), 0)
assert.equal(E.pay(s, 2000), 2000)
assert.equal(s.cash, 8000)
assert.equal(s.paid, 2000)
assert.equal(s.rt, 44)
s = E.start()
s.cash = E.debt
E.pay(s, 100)
assert.equal(s.earned, 10)
E.pay(s, 100)
assert.equal(s.earned, 18)
E.pay(s, Infinity)
assert.equal(s.earned, 213)
assert.equal(s.paid, E.debt)
assert.equal(s.cash, 0)
assert.ok(!s.boxes[14].clears)
assert.equal(E.pay(s, 10), 0)
s = start(0)
for (let j = 0; j < 739; j++) {
  if (!E.remaining(s)) {
    s.cash = E.refill(s)
    E.open(s, 0)
  }
  assert.equal(E.draw(s, miss).gem, false)
}
assert.ok(E.draw(s, miss).gem)
assert.equal(s.gems, 1)
s = start(0)
s.u.pity = 1
for (let j = 0; j < 4; j++) assert.equal(E.draw(s, miss).win, 0)
assert.ok(E.draw(s, miss).win > 0)
E.draw(s, miss)
assert.equal(E.open(s, 1), false)
s.cash = E.price(s, 1)
assert.ok(E.unlock(s, 1))
assert.equal(E.open(s, 1), true)
assert.equal(s.cash, 0)
assert.equal(E.open(s, 3), false)
console.log(
  'PASS paid restocks, levels, auto-pay reserve, zero-cash recovery, payment thresholds, drop guarantee, pity, unlock rules',
)

const approx = (a, b) => assert.ok(Math.abs(a - b) < 1e-10, a + ' vs ' + b)
s = start(0)
assert.deepEqual(
  E.packs.map((n) => E.refill(s, 0, n)),
  [80, 152, 288],
)
assert.deepEqual(
  E.nextOdds(s).map((a) => a[0].chance),
  [0.255, 0.13, 0.055, 0.017, 0.003, 0.54],
)
s.boxes[0].wins = 4
assert.equal(E.nextOdds(s)[0][0].amount, 7)
s.u.pity = 2
s.miss = 2
approx(E.nextOdds(s)[0][0].chance, 0.795)
assert.deepEqual(E.nextOdds(s)[5], [{ amount: 0, chance: 0 }])
s = start(2)
approx(E.nextOdds(s)[1][0].chance, 0.11 + 0.583 / 6)
s = start(3)
assert.deepEqual(E.nextOdds(s)[0], [
  { amount: 5, chance: 0.24 },
  { amount: 15, chance: 0.08 },
])
s = start(5)
s.boxes[5].count = 49
approx(E.nextOdds(s)[3][0].chance, 0.995)
assert.equal(E.nextOdds(s)[5][0].chance, 0)

let seed = 282
function random() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
  return seed / 4294967296
}
assert.deepEqual([...new Set(E.tabsPerCard)].sort(), [2, 3, 4])
for (let i = 0; i < 15; i++)
  for (const n of E.packs) {
    s = E.start()
    s.top = Math.max(0, i - 1)
    s.boxes[i].level = n === 25 ? 1 : 5
    if (n > 25) Object.assign(s.u, { combo: 2, luck: 3, pity: 1, weight: 3, bonus: 2, sale: 3 })
    const standard = E.refill(s, i, 25)
    const price = E.price(s, i, n)
    assert.equal(price - E.price(s, i, 25), E.refill(s, i, n) - standard)
    assert.equal(E.refill(s, i, n), Math.round((((standard * n) / 25) * (100 - E.savings[n])) / 100))
    s.cash = price
    assert.equal(E.open(s, i, 27), false)
    if (i) assert.ok(E.unlock(s, i))
    assert.ok(E.open(s, i, n))
    assert.equal(s.cash, 0)
    const pullCount = n * E.tabsPerCard[i]
    assert.equal(E.capacity(s.boxes[i]), pullCount)
    let left = n
    for (let j = 0; j < pullCount; j++) {
      const { used, tabs } = E.card(s)
      assert.equal(tabs, E.tabsPerCard[i])
      const odds = E.nextOdds(s)
      approx(
        odds.flat().reduce((tot, a) => tot + a.chance, 0),
        1,
      )
      assert.ok(odds.flat().every((a) => Number.isFinite(a.amount) && a.chance >= 0))
      const out = E.draw(s, random)
      assert.ok(odds[out.k < 0 ? 5 : out.k].some((a) => a.amount === out.win && a.chance > 0))
      assert.equal(out.cardComplete, used + 1 === tabs)
      if (out.cardComplete) left--
      assert.equal(E.remaining(s), left)
      assert.equal(out.complete, left === 0)
      assert.equal(out.bonus, left === 0 ? E.boxBonus(s) : 0)
    }
    assert.equal(left, 0)
    s.top = 14 // Runner should repeat the chosen size when there is no new theme to unlock.
    s.cash = E.refill(s)
    assert.ok(E.restock(s))
    assert.equal(E.remaining(s), n)
    assert.equal(E.card(s).tabs, E.tabsPerCard[i])
    assert.equal(s.cash, 0)
  }
console.log('PASS card completion, discounts, repeat purchases and next-tab probabilities for all 45 boxes')

for (const [cash, smaller, theme, size, spent] of [
  [568, true, 1, 100, 568],
  [567, true, 1, 50, 347],
  [346, true, 1, 25, 230],
  [229, true, 0, 50, 152],
  [151, true, 0, 25, 80],
  [79, true, 0, 0, 0],
  [567, false, 0, 100, 288],
  [287, false, 0, 0, 0],
]) {
  s = E.start()
  s.cash = cash
  const prefs = { size: 100, smaller }
  assert.equal(E.restock(s, prefs), Boolean(size))
  assert.deepEqual([s.i, E.remaining(s), s.cash], [theme, size, cash - spent])
  assert.equal(prefs.size, 100)
}
s = E.start()
s.cash = 300
assert.ok(E.open(s, 0, 50))
assert.equal(E.restock(s, { size: 100, smaller: true }), false)
s.boxes[0].count = E.capacity(s.boxes[0])
s.cash = 160
assert.ok(E.restock(s))
assert.equal(E.remaining(s), 50)
s.cash = 310
assert.equal(E.autoPay(s, 500, { size: 100, smaller: true }), 22)
assert.equal(s.cash, 288)
assert.equal(E.autoPay(s, 500, { size: 25, smaller: false }), 100)
s = E.start()
assert.ok(E.takeFree(s))
E.draw(s, won)
E.draw(s, won)
assert.equal(E.restock(s, { size: 25, smaller: true }), false)
assert.equal(s.free.active, true)
console.log('PASS runner exact size, partial affordability, fallback priority, reserve, free card exclusion')

for (const i of [0, 1, 3]) {
  for (const press of [1, 2, 3, 4, 5]) {
    s = start(i)
    s.u.press = press
    const tabs = E.card(s).tabs
    let previous = 0
    for (const tray of [0, 1, 2]) {
      s.u.tray = tray
      s.u.tap = 0
      const normal = E.rate(s)
      assert.ok(normal >= previous)
      previous = normal
      for (const tap of [0, 1]) {
        s.u.tap = tap
        if (tap) assert.ok(E.rate(s) > normal)
        let total = 0
        for (let used = 0; used < tabs; ) {
          s.boxes[i].count = used
          const n = E.batchSize(s)
          assert.equal(n, Math.min(1 + tray, tabs - used))
          total += E.cycleTime(s, n)
          used += n
        }
        approx(E.rate(s), tabs / total)
      }
    }
  }
}
console.log('PASS tray widths, card boundaries, instant-open speed and throughput')

// One fee grants access without consuming a card or moving the player.
const first25 = [
  80, 230, 800, 3500, 18000, 220000, 650000, 2100000, 12500000, 36000000, 95000000, 380000000, 950000000,
  2500000000, 5100000000,
]
for (const [i, total] of first25.entries()) {
  for (let sale = 0; sale <= E.costs.sale.length; sale++) {
    const wholesale = (x) => Math.ceil((x * (100 - 7 * sale)) / 100)
    const fee = wholesale(total - E.refills[i])
    for (const [size, percent] of [
      [25, 100],
      [50, 95],
      [100, 90],
    ]) {
      s = E.start()
      s.i = s.top = Math.max(0, i - 1)
      s.u.sale = sale
      const price = Math.round((wholesale(E.refills[i]) * (size / 25) * percent) / 100)
      assert.equal(E.price(s, i, size), fee + price)
      if (i) {
        s.cash = fee + price
        assert.equal(E.open(s, i, size), false)
        s.cash = fee - 1
        assert.equal(E.unlock(s, i), false)
        s.cash = fee
        assert.ok(E.unlock(s, i))
        assert.deepEqual(
          [s.cash, s.i, s.top, E.remaining(s, i), s.boxes[i].unlockPaid],
          [0, i - 1, i - 1, 0, fee],
        )
        s.cash = 1e10
        assert.equal(E.unlock(s, i), false)
        assert.equal(E.unlock(s, i + 1), false)
        assert.equal(s.cash, 1e10)
      }
      s.cash = price - 1
      assert.equal(E.open(s, i, size), false)
      s.cash = price
      assert.ok(E.open(s, i, size))
      assert.deepEqual([s.cash, s.top, E.remaining(s), s.boxes[i].spent], [0, i, size, price])
      s.boxes[i].count = E.capacity(s.boxes[i])
      assert.equal(E.price(s, i, size), price)
    }
  }
}
s = E.start()
s.i = s.top = 2
s.cash = 2870
assert.deepEqual(
  E.packs.map((size) => E.refill(s, 3, size)),
  [630, 1197, 2268],
)
assert.ok(E.unlock(s, 3))
s.cash = 2268
assert.ok(E.restock(s, { size: 100 }))
assert.deepEqual([s.i, s.cash, E.remaining(s), s.boxes[3].spent], [3, 0, 100, 2268])
s = E.start()
s.cash = 229
assert.ok(E.restock(s))
assert.deepEqual([s.i, s.cash, s.boxes[1].unlockPaid], [0, 149, 0])
console.log('PASS fee-only unlocks, separate box purchases at all Wholesale ranks and prepaid runner orders')
