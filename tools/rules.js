const assert = require('node:assert/strict')
const E = require('../economy')
const won = () => 0.01,
  miss = () => 0.999
const start = (i) => {
  const s = E.start()
  s.top = s.i = i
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
  assert.equal(s.boxes[i].count, 0)
  E.pay(s, s.cash)
  assert.equal(s.cash, 0)
  assert.ok(E.draw(s, won).win > 0)
  assert.ok(s.cash > 0)
  assert.ok(E.open(s, 0))
  assert.ok(E.open(s, i))
}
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
for (let j = 0; j < 739; j++) assert.equal(E.draw(s, miss).gem, false)
assert.ok(E.draw(s, miss).gem)
assert.equal(s.gems, 1)
s = E.start()
s.u.pity = 1
for (let j = 0; j < 4; j++) assert.equal(E.draw(s, miss).win, 0)
assert.ok(E.draw(s, miss).win > 0)
assert.equal(E.open(s, 1), false)
s.cash = E.price(s, 1)
assert.equal(E.open(s, 1), true)
assert.equal(s.cash, 0)
assert.equal(E.open(s, 3), false)
console.log('PASS free refills, zero-cash recovery, payment thresholds, drop guarantee, pity, unlock rules')
