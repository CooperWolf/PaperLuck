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
  // A theme unlock lasts until rebirth. Bulk savings apply only to the cards.
  const unlockFees = [
    0, 100, 620, 2870, 17170, 218410, 647270, 2094860, 12484610, 35914290, 94761110, 378593750, 946470590,
    2486111110, 5070175440,
  ]
  const packs = [25, 50, 100]
  const savings = { 25: 0, 50: 5, 100: 10 }
  // All cards in a theme share the same layout, regardless of the pack size.
  const tabsPerCard = [3, 2, 2, 4, 3, 4, 3, 2, 4, 3, 4, 3, 4, 4, 4]
  const capacity = (b) => b.cards * b.tabs
  // With no index, use the card on the desk. Explicit indices always refer to paid stock.
  const stock = (s, i) => (i === undefined && s.free.active ? s.free : s.boxes[i ?? s.i])
  function card(s, i) {
    const { count, tabs } = stock(s, i)
    return { index: Math.floor(count / tabs), tabs, used: count % tabs }
  }
  // Prices per 25 cards, identical for the first box and replacements.
  const refills = [
    80, 130, 180, 630, 830, 1590, 2730, 5140, 15390, 85710, 238890, 1406250, 3529410, 13888890, 29824560,
  ]
  const maxLevel = 5
  const costs = {
    edge: [1, 3, 6],
    press: [3, 5, 10, 16, 24],
    value: [2, 4, 7, 12, 18],
    order: [2],
    split: [2],
    tray: [5, 10],
    tap: [9],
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
    'press order split value edge press tray luck value gem bonus combo weight tap press value sale pity luck press tray gem value weight bonus combo press sale value gem luck pity weight bonus combo sale'.split(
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
      free: { active: false, cards: 1, tabs: 2, count: 0, gross: 0, faces: ['', ''] },
      boxes: tabsPerCard.map((tabs) => ({
        cards: 25,
        tabs,
        count: 25 * tabs,
        faces: ['', '', '', ''],
        wins: 0,
        misses: 0,
        pot: 0,
        last: 0,
        clears: 0,
        level: 1,
        unlockPaid: 0,
        spent: 0,
        gross: 0,
      })),
    }
  }
  // A cycle loads a set of strips and tears them together. Additional slots cost
  // less time than the first. Instant open skips the tear phase of each cycle.
  const pressSpeed = (s) => [0, 0.65, 0.85, 1.05, 1.28, 1.5][s.u.press] * (1 + 0.08 * s.f.speed)
  const tearTime = (s) => (s.u.tap || !s.u.press ? 0 : 0.14 / pressSpeed(s))
  const cycleTime = (s, count) => [0, 0.86, 1.48, 1.96][count] / pressSpeed(s) + tearTime(s)
  function batchSize(s) {
    const { tabs, used } = card(s)
    return Math.min(1 + s.u.tray, tabs - used)
  }
  // Average throughput over a whole card, including its last partial batch.
  function rate(s) {
    if (!s.u.press) return 0
    const tabs = stock(s).tabs,
      width = 1 + s.u.tray
    let time = 0
    for (let left = tabs; left > 0; left -= width) time += cycleTime(s, Math.min(width, left))
    return tabs / time
  }
  const discounted = (s, n) => Math.ceil((n * (100 - 7 * s.u.sale)) / 100)
  const packOf = (s, i = s.i) => (packs.includes(s.boxes[i].cards) ? s.boxes[i].cards : 25)
  const refill = (s, i = s.i, n = packOf(s, i)) =>
    Math.round((discounted(s, refills[i]) * (n / 25) * (100 - savings[n])) / 100)
  const remaining = (s, i) => stock(s, i).cards - card(s, i).index
  // top tracks the last theme bought with cards. Paying for access alone
  // must not advance the runner, expose a later tier or change auto-pay.
  function unlockFee(s, i) {
    return i <= s.top || s.boxes[i].unlockPaid ? 0 : discounted(s, unlockFees[i])
  }
  function unlock(s, i) {
    if (i !== s.top + 1 || i >= rows.length) return false
    const fee = unlockFee(s, i)
    if (!fee || s.cash < fee) return false
    s.cash -= fee
    s.boxes[i].unlockPaid = fee
    return true
  }
  // Total cash required to play, including any outstanding unlock.
  function price(s, i, n = packOf(s, i)) {
    if (!packs.includes(n)) return Infinity
    if (remaining(s, i)) return 0
    return unlockFee(s, i) + refill(s, i, n)
  }
  const levelCost = (s, i = s.i) => (s.boxes[i].level < maxLevel ? s.boxes[i].level : 0)
  function levelUp(s, i = s.i) {
    if (s.free.active || !Number.isInteger(i) || i < 0 || i > s.top) return false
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
  // A single hand-claimed ticket, separate from all paid theme stock and upgrades.
  function takeFree(s) {
    if (card(s).used || (s.free.active && remaining(s))) return false
    Object.assign(s.free, { active: true, count: 0, gross: 0, faces: ['', ''] })
    return true
  }
  function freeOdds(s) {
    // A miss on tab one transfers the second tab's miss chance to the $1 prize.
    const guaranteed = s.free.count === 1 && !s.free.gross
    return [guaranteed ? 67 : 40, 20, 8, 4, 1, guaranteed ? 0 : 27].map((weight, k) => [
      { amount: k === 5 ? 0 : k + 1, chance: weight / 100 },
    ])
  }
  function drawFree(s, rng) {
    let ticket = Math.floor(rng() * 100)
    const [{ amount: win }] = freeOdds(s).find(([entry]) => (ticket -= Math.round(entry.chance * 100)) < 0)
    const cardComplete = ++s.free.count === s.free.tabs
    if (cardComplete) s.free.faces.fill('')
    s.free.gross += win
    s.cash += win
    s.done++
    return {
      k: win - 1,
      win,
      bonus: 0,
      gem: rollGem(s, rng),
      cardComplete,
      complete: false,
      free: true,
      m: 1,
      tag: '',
    }
  }
  const drop = (s) => 0.001 + 0.00005 * (s.free.active ? 0 : s.i) + 0.00009 * s.u.gem + 0.00007 * s.f.magnet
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
  // Size zero preserves the original policy. Repeat the last purchase on this
  // theme and start with 25 cards when unlocking a new one.
  const runnerSize = (s, prefs, i = s.i) => prefs?.size || packOf(s, i)
  function autoPay(s, total, prefs) {
    if (s.free.active) return 0
    const final = s.top === 14
    // Once the last box is cleared, the final payment can use the reserve.
    const reserve =
      final && s.boxes[14].clears && s.cash >= debt - s.paid ? 0 : refill(s, s.i, runnerSize(s, prefs))
    const spare = Math.max(0, s.cash - reserve)
    return pay(s, final ? spare : Math.min(spare, total / 5))
  }
  function open(s, i, n) {
    if (!Number.isInteger(i) || i < 0 || i >= rows.length || i > s.top + 1) return false
    if (unlockFee(s, i) || ((s.free.active || s.i !== i) && card(s).used)) return false
    n = n ?? packOf(s, i)
    if (!packs.includes(n)) return false
    const cost = price(s, i, n)
    if (s.cash < cost) return false
    if (cost) {
      s.cash -= cost
      Object.assign(s.boxes[i], {
        cards: n,
        tabs: tabsPerCard[i],
        count: 0,
        spent: cost,
        gross: 0,
        faces: ['', '', '', ''],
      })
      s.top = Math.max(i, s.top)
    }
    if (s.i !== i) s.streak = s.miss = 0
    s.free.active = false
    s.i = i
    return true
  }
  function restock(s, prefs) {
    if (s.free.active || remaining(s)) return false
    function buy(i) {
      const target = runnerSize(s, prefs, i)
      // Pick an affordable size before paying anything. A failed order must
      // leave enough cash for the runner to try the current theme instead.
      const size = [100, 50, 25].find(
        (n) => (n === target || (prefs?.smaller && n < target)) && s.cash >= price(s, i, n),
      )
      if (!size) return false
      if (unlockFee(s, i) && !unlock(s, i)) return false
      return open(s, i, size)
    }
    if (s.i === s.top && s.i + 1 < rows.length && buy(s.i + 1)) return true
    return buy(s.i)
  }
  // Both the paytable and the sampler use this same decision tree. No previews consume RNG.
  function roll(s, rng) {
    let r = rng() * 1000
    for (let k = 0; k < 5; k++) {
      r -= weight(s, s.i, k)
      if (r < 0) return k
    }
    return -1
  }
  function branches(s, raw) {
    const { i, u } = s,
      b = s.boxes[i]
    let k = raw,
      tag = '',
      extra = 0,
      m = 1,
      mystery = false
    if (i === 12 && k < 0 && s.miss >= 2) {
      k = 1
      tag = 'Reversal'
    }
    if (k < 0 && u.pity && s.miss >= 6 - 2 * u.pity) {
      k = 0
      tag = 'Safety net'
    }
    if (i === 2 && k < 0)
      return [
        { k: 1, tag: 'Wild', p: 1 / 6 },
        { k, p: 5 / 6 },
      ]
    if (i === 4 && k < 0) {
      mystery = true
      if (b.misses % 3 === 2) return [0, 1, 2].map((k) => ({ k, tag: 'Mystery', mystery, p: 1 / 3 }))
    }
    if (i === 5 && b.count % 50 === 49) {
      k = Math.max(k, 3)
      tag = 'Express'
    }
    if (i === 9 && k >= 0 && k < 2) {
      const options = rows[i][2].map((_, j) => ({
        k: Math.max(k, j),
        tag: 'Second pick',
        p: weight(s, i, j) / 1000,
      }))
      options.push({ k, tag: 'Second pick', p: 1 - matchChance(s) / 100 })
      return options
    }
    if (k >= 0) {
      if (!i && b.wins % 5 === 4) {
        extra = 5
        tag = 'Five seals'
      }
      if (i === 1 && s.streak > 0) m = 2
      if (i === 3)
        return [
          { k, m: 3, p: 0.25 },
          { k, p: 0.75 },
        ]
      if (i === 6 && b.count % 7 === 6) m = 2
      if (i === 7 && b.last)
        return [
          { k, extra: b.last, tag: 'Echo', p: 0.2 },
          { k, p: 0.8 },
        ]
      if (i === 8 && k >= 3) {
        extra = b.pot
        tag = 'Pot'
      }
      if (i === 10) m = 2 ** Math.min(2, s.streak)
      if (i === 11 && b.count % 3 === 2) {
        extra = 5
        tag = 'Moonlight'
      }
      if (i === 13 && b.wins % 4 === 3) {
        k = Math.min(k + 1, 4)
        tag = 'Gilded'
      }
      if (i === 14)
        return [
          { k, m: 5, p: 0.1 },
          { k, p: 0.9 },
        ]
    }
    return [{ k, tag, extra, m, mystery, p: 1 }]
  }
  function multiplier(s) {
    return rows[s.i][0] * power(s.bank) * (1 + 0.25 * s.u.value) * (1 + 0.12 * s.f.ink)
  }
  function payout(s, { k, m = 1, extra = 0 }) {
    if (k < 0 || k >= 5) return 0
    const base = (rows[s.i][1][k] * m + extra) * (1 + Math.min(4, s.streak) * s.u.combo * 0.08)
    return Math.round(base * multiplier(s))
  }
  function boxBonus(s) {
    return Math.round(capacity(s.boxes[s.i]) * 0.18 * s.u.bonus * multiplier(s))
  }
  function nextOdds(s) {
    if (s.free.active) return freeOdds(s)
    // At checkout, quote the first strip of a replacement, not the spent box.
    const i = s.i
    if (!remaining(s)) {
      const boxes = s.boxes.slice()
      boxes[i] = { ...boxes[i], count: 0, cards: packOf(s) }
      s = { ...s, boxes }
    }
    const bySymbol = Array.from({ length: 6 }, () => new Map())
    for (let raw = -1; raw < 5; raw++) {
      const prob = raw < 0 ? 1 - matchChance(s) / 100 : weight(s, i, raw) / 1000
      for (const option of branches(s, raw)) {
        const table = bySymbol[option.k < 0 ? 5 : option.k],
          amount = payout(s, option)
        table.set(amount, (table.get(amount) || 0) + prob * option.p)
      }
    }
    return bySymbol.map((table, k) => {
      if (!table.size) table.set(payout(s, { k }), 0)
      return [...table].sort(([a], [b]) => a - b).map(([amount, chance]) => ({ amount, chance }))
    })
  }
  function rollGem(s, rng) {
    const gem = rng() < drop(s) || ++s.dry >= 740
    if (gem) {
      s.gems++
      s.dry = 0
    }
    return gem
  }
  function draw(s, rng = Math.random) {
    if (!remaining(s)) return null
    if (s.free.active) return drawFree(s, rng)
    const { i } = s,
      b = s.boxes[i],
      current = card(s)
    const options = branches(s, roll(s, rng))
    let r = options.length === 1 ? 0 : rng(),
      choice = options[options.length - 1]
    for (const option of options)
      if ((r -= option.p) < 0) {
        choice = option
        break
      }
    const { k, tag = '', m = 1, mystery } = choice
    const win = payout(s, choice)
    if (mystery) b.misses++
    if (k >= 0) {
      b.wins++
      s.streak++
      s.miss = 0
      if (i === 8 && k >= 3) b.pot = 0
      b.last = rows[i][1][k]
    } else {
      s.streak = 0
      s.miss++
      if (i === 8) b.pot++
    }
    const cardComplete = current.used + 1 === current.tabs
    if (cardComplete) b.faces.fill('')
    const complete = ++b.count === capacity(b)
    if (complete) b.clears++
    const bonus = complete ? boxBonus(s) : 0
    const gem = rollGem(s, rng)
    b.gross += win + bonus
    s.cash += win + bonus
    s.done++
    return { k, win, bonus, gem, cardComplete, complete, m, tag }
  }
  return {
    rows,
    debt,
    unlockFees,
    unlockFee,
    unlock,
    refills,
    refill,
    remaining,
    weight,
    matchChance,
    levelCost,
    levelUp,
    maxLevel,
    stock,
    takeFree,
    autoPay,
    restock,
    packs,
    savings,
    packOf,
    capacity,
    tabsPerCard,
    card,
    nextOdds,
    boxBonus,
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
    batchSize,
    cycleTime,
    tearTime,
    runnerSize,
    price,
    drop,
    pay,
    open,
    draw,
  }
})()
if (typeof module !== 'undefined') module.exports = Economy
