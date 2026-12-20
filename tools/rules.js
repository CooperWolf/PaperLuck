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
  for (let j = 0; j < E.sizes[i]; j++) E.draw(s, miss)
  assert.equal(s.boxes[i].clears, 1)
  assert.equal(E.remaining(s), 0)
  const empty = structuredClone(s)
  assert.equal(E.draw(s, won), null)
  assert.deepEqual(s, empty)
  E.pay(s, s.cash)
  assert.equal(E.open(s, i), false)
  assert.equal(E.restock(s), false)
  assert.equal(E.remaining(s), 0)
  while (E.recycle(s)) {}
  assert.equal(s.cash, E.refill(s, 0))
  assert.ok(E.open(s, 0))
  assert.equal(s.cash, 0)
  assert.equal(E.recycle(s), 0)
  assert.ok(E.draw(s, won).win > 0)
}
s = E.start()
assert.equal(E.draw(s), null)
assert.ok(E.open(s, 0))
assert.equal(s.cash, 0)
E.draw(s, won)
s.cash = E.price(s, 1)
assert.ok(E.open(s, 1))
assert.equal(s.cash, 0)
assert.ok(E.open(s, 0))
assert.equal(E.remaining(s), 29)
assert.ok(E.open(s, 1))
assert.equal(E.remaining(s), 36)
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
s.boxes[0].count = E.sizes[0]
s.cash = 50
assert.equal(E.autoPay(s, 500), 20)
assert.equal(s.cash, 30)
assert.ok(E.restock(s))
assert.equal(s.cash, 0)
assert.equal(E.restock(s), false)
s.boxes[0].count = E.sizes[0]
s.cash = 150
assert.ok(E.restock(s))
assert.equal(s.i, 1)
assert.equal(s.cash, 30)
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
assert.equal(E.open(s, 1), false)
s.cash = E.price(s, 1)
assert.equal(E.open(s, 1), true)
assert.equal(s.cash, 0)
assert.equal(E.open(s, 3), false)
console.log(
  'PASS paid restocks, levels, auto-pay reserve, zero-cash recovery, payment thresholds, drop guarantee, pity, unlock rules',
)
