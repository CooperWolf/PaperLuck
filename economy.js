// Integer dollars. Each row gives the unit, five prizes (in units), and their weights per 1000 pulls.
const Economy = (() => {
  const rows = [
    [1, [2, 5, 10, 25, 100], [255, 130, 55, 17, 3]], // every fifth win +5
    [2, [2, 4, 8, 20, 60], [300, 120, 60, 22, 4]], // 2+ streak doubles
    [3, [2, 5, 12, 30, 80], [220, 110, 70, 14, 3]], // wild 1/6 of misses pays 5
    [5, [1, 4, 9, 18, 55], [320, 160, 65, 16, 5]], // 1/4 triple
    [8, [2, 5, 10, 25, 75], [210, 100, 40, 22, 5]], // every third dud mystery 2-10
    [12, [1, 3, 9, 25, 150], [260, 130, 50, 18, 5]], // 50th pull guaranteed at least 25
    [18, [2, 6, 12, 24, 48], [255, 122, 60, 20, 6]], // every 7th double
    [26, [1, 4, 8, 16, 64], [300, 160, 70, 32, 6]], // echo prior base win 1/5
    [38, [1, 3, 8, 30, 250], [240, 95, 45, 14, 7]], // progressive pot +1 per miss until top two
    [54, [2, 4, 6, 15, 40], [265, 145, 63, 32, 8]], // prize 1 or 2 reroll best
    [62, [2, 4, 8, 16, 32], [240, 110, 60, 30, 15]], // doubles for each consecutive to 4
    [110, [1, 5, 10, 25, 75], [275, 95, 65, 20, 4]], // every third pull +5 if won
    [140, [2, 5, 12, 28, 90], [180, 100, 60, 24, 5]], // reverse misses into wins after 2
    [160, [1, 3, 7, 20, 100], [315, 120, 65, 29, 6]], // upgrades every 4th win rank
    [200, [2, 5, 12, 25, 125], [250, 125, 64, 25, 6]], // 1/10 x5
  ]
  const debt = 4e9
  const prices = [
    0, 120, 800, 3500, 18000, 220000, 650000, 2100000, 12500000, 36000000, 95000000, 380000000, 950000000,
    1900000000, 3700000000,
  ]
  const sizes = rows.map((_, i) => 30 + 6 * i)
  // The first purchase of a new theme includes its first batch of tabs.
  const refills = [
    30, 90, 150, 300, 600, 950, 2400, 7400, 12000, 96000, 215000, 1800000, 3600000, 15000000, 34000000,
  ]
  const maxLevel = 5
  const costs = {
    edge: [1, 3, 6],
    press: [3, 5, 10, 16, 24],
    value: [2, 4, 7, 12, 18],
    order: [2],
    split: [2],
    tray: [4, 9],
    tap: [8],
    luck: [3, 6, 12],
    weight: [4, 10, 15],
    pity: [5, 12],
    combo: [4, 8, 14],
    bonus: [3, 8, 14],
    sale: [5, 10, 16],
    gem: [5, 10, 16],
  }
  const tree = {
    starter: [2],
    ink: [2, 4, 6],
    speed: [3, 6],
    magnet: [3, 5],
    purse: [2, 4, 6],
    binder: [2],
    charm: [3, 6],
  }
  const guide =
    'press order split value edge press luck value gem bonus combo weight press value sale pity luck press gem value weight bonus combo press sale value gem luck pity weight bonus combo sale'.split(
      ' ',
    )
  const needs = { speed: 'starter', binder: 'starter', purse: 'ink', charm: 'magnet' }
  const marks = [10, 24, 40, 52]
  const power = (n) => Math.pow(1.12, Math.min(n, 52)) * (1 + 0.02 * Math.max(n - 52, 0))
  const threshold = (n) => Math.min(debt, n <= 10 ? n * 10 : Math.round(100 * 2 ** ((n - 10) / 8)))
  const levels = (obj) => Object.fromEntries(Object.keys(obj).map((k) => [k, 0]))
  function start(f = levels(tree), bank = 0) {
    let u = levels(costs)
    if (f.starter) u.press = 1
    if (f.binder) u.order = u.split = 1
    return {
      f,
      bank,
      u,
      i: 0,
      top: 0,
      done: 0,
      paid: 0,
      cash: refills[0],
      rt: 3 * f.purse,
      earned: 0,
      gems: 0,
      dry: 0,
      streak: 0,
      miss: 0,
      boxes: rows.map((_, i) => ({
        count: sizes[i],
        wins: 0,
        misses: 0,
        pot: 0,
        last: 0,
        clears: 0,
        level: 1,
        spent: 0,
        gross: 0,
      })),
    }
  }
  const rate = (s) => [0, 0.65, 1, 1.35, 1.7, 2][s.u.press] * (1 + 0.08 * s.f.speed)
  const discounted = (s, n) => Math.ceil((n * (100 - 7 * s.u.sale)) / 100)
  const refill = (s, i = s.i) => discounted(s, refills[i])
  const remaining = (s, i = s.i) => sizes[i] - s.boxes[i].count
  const price = (s, i) => (i > s.top ? discounted(s, prices[i]) : remaining(s, i) ? 0 : refill(s, i))
  const levelCost = (s, i = s.i) => (s.boxes[i].level < maxLevel ? s.boxes[i].level : 0)
  function levelUp(s, i = s.i) {
    if (!Number.isInteger(i) || i < 0 || i > s.top) return false
    const cost = levelCost(s, i)
    if (!cost || s.rt < cost) return false
    s.rt -= cost
    s.boxes[i].level++
    return true
  }
  // Each level converts four percentage points of misses to wins on this theme alone.
  function weight(s, i, k) {
    const { u, f } = s
    const rig = k === 0 ? 25 * u.luck + 12 * f.charm : k === 1 ? 11 * u.weight : k === 2 ? 6 * u.weight : 0
    const local = [18, 14, 8, 0, 0][k] * (s.boxes[i].level - 1)
    return rows[i][2][k] + rig + local
  }
  function matchChance(s, i = s.i) {
    return rows[i][2].reduce((sum, _, k) => sum + weight(s, i, k), 0) / 10
  }
  // Only available when there are no tabs in stock and no affordable boxes.
  function scrapValue(s) {
    if (s.cash >= refill(s, 0) || s.boxes.some((_, i) => remaining(s, i) > 0)) return 0
    return Math.min(5, refill(s, 0) - s.cash)
  }
  function recycle(s) {
    const earned = scrapValue(s)
    s.cash += earned
    return earned
  }
  const drop = (s) => 0.001 + 0.00005 * s.i + 0.00009 * s.u.gem + 0.00007 * s.f.magnet
  function pay(s, x) {
    if (!(x > 0)) return 0
    x = Math.min(Math.floor(x), debt - s.paid, s.cash)
    s.cash -= x
    s.paid += x
    while (threshold(s.earned + 1) <= s.paid && threshold(s.earned) < debt) {
      s.rt++
      s.earned++
    }
    return x
  }
  function autoPay(s, total) {
    const final = s.top === 14
    // Once the last box is cleared, the final payment can use the reserve.
    const reserve = final && s.boxes[14].clears && s.cash >= debt - s.paid ? 0 : refill(s)
    const spare = Math.max(0, s.cash - reserve)
    return pay(s, final ? spare : Math.min(spare, total / 5))
  }
  function open(s, i) {
    if (!Number.isInteger(i) || i < 0 || i >= rows.length || i > s.top + 1) return false
    const cost = price(s, i)
    if (s.cash < cost) return false
    if (cost) {
      s.cash -= cost
      Object.assign(s.boxes[i], { count: 0, spent: cost, gross: 0 })
      s.top = Math.max(i, s.top)
    }
    if (s.i !== i) s.streak = s.miss = 0
    s.i = i
    return true
  }
  function restock(s) {
    if (remaining(s)) return false
    if (s.i === s.top && open(s, s.i + 1)) return true
    return open(s, s.i)
  }
  function draw(s, rng = Math.random) {
    if (!remaining(s)) return null
    const { u, f, i } = s,
      b = s.boxes[i],
      [unit, p] = rows[i]
    function roll() {
      let r = rng() * 1000
      for (let k = 0; k < 5; k++) {
        r -= weight(s, i, k)
        if (r < 0) return k
      }
      return -1
    }
    let k = roll(),
      tag = '',
      extra = 0,
      m = 1
    if (i === 12 && k < 0 && s.miss >= 2) {
      k = 1
      tag = 'Reversal'
    }
    if (k < 0 && u.pity && s.miss >= 6 - 2 * u.pity) {
      k = 0
      tag = 'Safety net'
    }
    if (i === 2 && k < 0 && rng() < 1 / 6) {
      k = 1
      tag = 'Wild'
    }
    if (i === 4 && k < 0 && ++b.misses % 3 === 0) {
      k = Math.floor(rng() * 3)
      tag = 'Mystery'
    }
    if (i === 5 && b.count % 50 === 49) {
      k = Math.max(k, 3)
      tag = 'Express'
    }
    if (i === 9 && k >= 0 && k < 2) {
      k = Math.max(k, roll())
      tag = 'Second pick'
    }
    if (k >= 0) {
      b.wins++
      s.streak++
      s.miss = 0
      if (!i && b.wins % 5 === 0) {
        extra = 5
        tag = 'Five seals'
      }
      if (i === 1 && s.streak > 1) m = 2
      if (i === 3 && rng() < 0.25) m = 3
      if (i === 6 && b.count % 7 === 6) m = 2
      if (i === 7 && b.last && rng() < 0.2) {
        extra = b.last
        tag = 'Echo'
      }
      if (i === 8 && k >= 3) {
        extra = b.pot
        b.pot = 0
        tag = 'Pot'
      }
      if (i === 10) m = 2 ** Math.min(2, s.streak - 1)
      if (i === 11 && b.count % 3 === 2) {
        extra = 5
        tag = 'Moonlight'
      }
      if (i === 13 && b.wins % 4 === 0) {
        k = Math.min(k + 1, 4)
        tag = 'Gilded'
      }
      if (i === 14 && rng() < 0.1) m = 5
      b.last = p[k]
    } else {
      s.streak = 0
      s.miss++
      if (i === 8) b.pot++
    }
    const complete = ++b.count === sizes[i]
    if (complete) {
      b.clears++
    }
    const base =
      (k < 0 ? 0 : p[k] * m + extra) * (1 + Math.min(4, Math.max(0, s.streak - 1)) * u.combo * 0.08)
    const mult = unit * power(s.bank) * (1 + 0.25 * u.value) * (1 + 0.12 * f.ink)
    const win = Math.round(base * mult)
    const bonus = complete ? Math.round(sizes[i] * 0.18 * u.bonus * mult) : 0
    let gem = rng() < drop(s) || ++s.dry >= 740
    if (gem) {
      s.gems++
      s.dry = 0
    }
    b.gross += win + bonus
    s.cash += win + bonus
    s.done++
    return { k, win, bonus, gem, complete, m, tag }
  }
  return {
    rows,
    debt,
    prices,
    refills,
    refill,
    remaining,
    weight,
    matchChance,
    levelCost,
    levelUp,
    maxLevel,
    scrapValue,
    recycle,
    autoPay,
    restock,
    sizes,
    costs,
    tree,
    guide,
    needs,
    marks,
    power,
    threshold,
    levels,
    start,
    rate,
    price,
    drop,
    pay,
    open,
    draw,
  }
})()
if (typeof module !== 'undefined') module.exports = Economy
