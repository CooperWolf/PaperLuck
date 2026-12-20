'use strict'
const E = Economy,
  $ = (id) => document.getElementById(id),
  dialog = $('dialog'),
  STORAGE = 'paperluck-v1'
const money = (n) => '$' + n.toLocaleString('en-US')
function compact(n) {
  if (n < 10000) return money(n)
  const j = Math.min(5, Math.floor(Math.log10(n) / 3))
  return '$' + Number((n / 1000 ** j).toFixed(2)) + ['', 'K', 'M', 'B', 'T', 'Q'][j]
}
const time = (x) =>
  [Math.floor(x / 3600), Math.floor(x / 60) % 60, Math.floor(x) % 60]
    .map((v) => String(v).padStart(2, '0'))
    .join(':')
const repeat = (n, fn) => Array.from({ length: n }, (_, j) => fn(j)).join('')
const stat = (name, v) => `<div class="stats"><span>${name}</span><b>${v}</b></div>`
const btn = (id, text, cls = '', disabled = false) =>
  `<button data-go="${id}" class="${cls}" ${disabled ? 'disabled' : ''}>${text}</button>`
const put = (id, v) => {
  if ($(id).textContent !== String(v)) $(id).textContent = v
}
const html = (id, v) => {
  if ($(id)._html !== v) {
    $(id).innerHTML = v
    $(id)._html = v
  }
}
function toast(msg) {
  const node = document.createElement('div')
  node.className = 'toast'
  node.textContent = msg
  const t = $('toasts')
  if (t.children.length > 1) t.firstChild.remove()
  t.append(node)
  setTimeout(() => node.remove(), 2700)
}
const upgrades = {
  edge: ['bolt', 'Quick tear', 'Peel 20% less distance per level.'],
  press: ['robot', 'Auto-peeler', 'Opens tabs automatically.'],
  value: ['cash', 'Bigger prizes', '+25% to all payouts.'],
  order: ['box', 'Box runner', 'Buy the next tier or restock when empty.'],
  split: ['book', 'Auto-pay', 'Save for a box, then pay 20%. Box 15 pays all spare cash.'],
  tray: ['tray', 'Wide tray', 'Open an extra tab per drag or auto-peel.'],
  tap: ['hand', 'Instant open', 'Tap to open. Auto-peeler skips the tear delay.'],
  luck: ['clover', 'Lucky charm', '+2.5% chance to match.'],
  weight: ['star', 'Loaded ink', '+1.7% chance of mid-tier matches.'],
  pity: ['heart', 'Safety net', 'Win after 4, then 2 misses.'],
  combo: ['flame', 'Hot streak', '+8% per extra win, up to four.'],
  bonus: ['seal', 'Box bonus', 'Earn a reward for finishing each box.'],
  sale: ['ticket', 'Wholesale', '7% off new boxes and restocks.'],
  gem: ['gem', 'Gem finder', '+0.009% rebirth drop chance.'],
}
const permanents = {
  starter: ['robot', 'Clockwork helper', 'Start each run with an auto-peeler.'],
  binder: ['book', 'Standing orders', 'Start with auto-pay and box runner.'],
  speed: ['bolt', 'Brass gears', '+8% automatic peel speed.'],
  ink: ['cash', 'Golden ink', '+12% payouts forever.'],
  purse: ['coin', 'Keepsake purse', 'Start each new run with 3 extra run tokens per level.'],
  magnet: ['gem', 'Crystal lens', '+0.007% rebirth drop chance.'],
  charm: ['clover', 'Pressed clover', '+1.2% chance of a match.'],
}
const guide = E.guide
function fresh() {
  return {
    version: 7,
    s: E.start(),
    stats: { seconds: 0, tabs: 0, total: 0, best: 0, runs: 0 },
    victory: null,
    endless: false,
    sp: 0,
    volume: 0.55,
    mute: false,
    press: true,
    split: true,
    order: true,
    runner: { size: 0, smaller: false },
    guide: false,
    seed: Math.floor(Math.random() * 4294967296),
  }
}
function validate(obj, base = fresh()) {
  if (Array.isArray(base)) {
    if (!Array.isArray(obj) || (base.length && base.length !== obj.length)) throw Error()
    return base.map((el, k) => validate(obj[k], el))
  }
  if (base && typeof base === 'object') {
    if (!obj || typeof obj !== 'object') throw Error()
    return Object.fromEntries(Object.keys(base).map((k) => [k, validate(obj[k], base[k])]))
  }
  if (base === null) return null
  if (
    typeof obj !== typeof base ||
    (typeof obj === 'number' && (!Number.isFinite(obj) || obj < 0 || obj > 1e30))
  )
    throw Error()
  return obj
}
function decode(raw) {
  const data = JSON.parse(raw)
  // Previous saves already owned a batch for each unlocked theme.
  if (data.version === 1) {
    data.s.boxes.forEach((b, i) => {
      if (i > data.s.top) b.count = 30 + 6 * i
      Object.assign(b, { level: 1, spent: 0, gross: 0 })
    })
    data.version = 2
  }
  if (data.version === 2) {
    data.s.boxes.forEach((b, i) => {
      // Keep every outstanding strip. Old saves only recorded the number opened.
      const oldTabs = 30 + 6 * i
      if (!Number.isInteger(b.count) || b.count < 0 || b.count > oldTabs) throw Error()
      if (b.count === oldTabs) {
        b.cards = 25
        b.count = 75
      } else b.cards = oldTabs / 3
      b.faces = Array.from({ length: 4 }, (_, j) => (j < b.count % 3 ? 'old' : ''))
    })
    if (!data.s.done && data.s.cash === 30 && !data.s.paid && data.s.boxes[data.s.i].count === 75)
      data.s.cash = E.refills[0]
    data.version = 3
  }
  if (data.version === 3) {
    // Purchased stock contained exactly three pulls per card on average. Regroup it
    // without granting or charging for any pulls. New purchases use the theme layout.
    data.s.boxes.forEach((b, i) => {
      if (!Number.isInteger(b.count) || b.count < 0 || b.count > b.cards * 3) throw Error()
      if (!Array.isArray(b.faces) || b.faces.length !== 4) throw Error()
      if (b.count === b.cards * 3) {
        b.tabs = E.tabsPerCard[i]
        b.count = E.capacity(b)
        return
      }
      b.tabs = 3
      const used = b.count % 3
      if (b.faces[3] || b.faces.filter(Boolean).length !== used) {
        const revealed = b.faces.filter(Boolean)
        b.faces = Array.from({ length: 4 }, (_, j) => (j < used ? revealed[j] || 'old' : ''))
      }
    })
    data.version = 4
  }
  if (data.version === 4) {
    data.s.free ??= E.start().free
    data.version = 5
  }
  if (data.version === 5) {
    data.runner = { size: 0, smaller: false }
    data.version = 6
  }
  if (data.version === 6) {
    // Existing purchases keep their access. Split combined first-box receipts
    // using the wholesale rank at purchase, which may differ from today's rank.
    data.s.boxes.forEach((b, i) => {
      b.unlockPaid = 0
      if (!i || i > data.s.top || !E.packs.includes(b.cards) || !b.spent) return
      if (b.clears > 1 || (b.clears === 1 && b.count < E.capacity(b))) return
      for (let sale = 0; sale <= E.costs.sale.length; sale++) {
        const quote = { ...data.s, top: i - 1, u: { sale } }
        const fee = E.unlockFee(quote, i)
        if (b.spent === fee + E.refill(quote, i, b.cards)) {
          b.unlockPaid = fee
          b.spent -= fee
          break
        }
      }
    })
    data.version = 7
  }
  const v = validate(data),
    s = v.s
  if (
    s.free.cards !== 1 ||
    s.free.tabs !== 2 ||
    ![0, 1, 2].includes(s.free.count) ||
    s.free.faces.some((face) => face && !/^[0-4]{3}$/.test(face)) ||
    s.free.faces.filter(Boolean).length !== s.free.count % 2 ||
    s.free.gross > s.free.count * 5 ||
    (s.free.active && E.card(s, s.i).used > 0) ||
    v.version !== 7 ||
    ![0, ...E.packs].includes(v.runner.size) ||
    v.volume > 1 ||
    s.i > s.top ||
    s.top > 14 ||
    s.paid > E.debt ||
    s.earned > 213 ||
    !Number.isInteger(s.earned) ||
    !Number.isInteger(s.i) ||
    !Number.isInteger(s.top)
  )
    throw Error()
  for (const [levels, costs] of [
    [s.u, E.costs],
    [s.f, E.tree],
  ])
    for (let k in levels) if (!Number.isInteger(levels[k]) || levels[k] > costs[k].length) throw Error()
  if (s.paid < E.threshold(s.earned) || (s.paid < E.debt && s.paid >= E.threshold(s.earned + 1)))
    throw Error()
  if (
    s.boxes.some(
      (b, i) =>
        !Number.isInteger(b.unlockPaid) ||
        b.unlockPaid > E.unlockFees[i] ||
        (i > s.top + 1 && b.unlockPaid > 0) ||
        !Number.isInteger(b.count) ||
        (!E.packs.includes(b.cards) && b.cards !== 10 + i * 2) ||
        (b.tabs !== E.tabsPerCard[i] && b.tabs !== 3) ||
        b.count > E.capacity(b) ||
        (i > s.top && b.count !== E.capacity(b)) ||
        b.faces.some((face, j) => face && (j >= E.card(s, i).tabs || !/^(old|[0-4]{3})$/.test(face))) ||
        b.faces.filter(Boolean).length !== E.card(s, i).used ||
        !Number.isInteger(b.level) ||
        b.level < 1 ||
        b.level > E.maxLevel,
    )
  )
    throw Error()
  if (data.victory) v.victory = validate(data.victory, fresh().stats)
  if (v.endless && !v.victory) throw Error()
  return v
}
let save = fresh(),
  storageOK = true
try {
  const raw = localStorage.getItem(STORAGE)
  if (raw) save = decode(raw)
} catch {
  storageOK = false
  toast('Save unavailable. Use Export in Settings.')
}
let s = save.s,
  speed = 1,
  view = 'shop',
  drag = null,
  autoClock = 0,
  lock = 0,
  stamp = performance.now(),
  queued = null,
  lastSave = 0
function persist() {
  try {
    localStorage.setItem(STORAGE, JSON.stringify(save))
    storageOK = true
  } catch {
    if (storageOK) toast('Local storage blocked. Export a save in Settings.')
    storageOK = false
  }
}
function noise() {
  const c = document.createElement('canvas')
  c.width = c.height = 200
  const g = c.getContext('2d')
  for (let j = 0; j < 22500; j++) {
    g.fillStyle = 'rgba(78,47,7,' + Math.random() ** 4 + ')'
    g.fillRect(Math.random() * 200, Math.random() * 200, Math.random() * 1.7, 1)
  }
  document.documentElement.style.setProperty('--grain', 'url(' + c.toDataURL() + ')')
}
noise()
document
  .querySelectorAll('[data-art]')
  .forEach((n) => (n.innerHTML = icon(n.dataset.art, n.tagName === 'I' && n.closest('header') ? 39 : 28)))
document
  .querySelectorAll('[data-line]')
  .forEach((n) => (n.innerHTML = line(n.dataset.line, n.closest('.controls') ? 23 : 19)))
$('logo').innerHTML =
  `<svg viewBox="0 0 66 56" width="1.35em" height="1.18em"><g transform="rotate(23 35 30)"><rect x="8" y="9" width="48" height="38" rx="6" fill="#edaa54" stroke="#303f2d" stroke-width="3"/></g><path d="M5 7H60V21Q51 27 60 33V47H5V33Q14 27 5 21Z" fill="#f9e9ad" stroke="#284731" stroke-linejoin="round" stroke-width="3.5"/><g transform="translate(15 9)">${icon('clover', 36)}</g></svg>`
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
function burst(x, y, n = 18) {
  if (reduced.matches || speed > 4) return
  const c = $('confetti'),
    g = c.getContext('2d')
  c.width = innerWidth
  c.height = innerHeight
  const bits = Array.from({ length: n }, () => [
    Math.random() * 10 - 5,
    -3 - Math.random() * 8,
    Math.random() * 6,
  ])
  const start = performance.now()
  function tick(t) {
    const a = (t - start) / 16
    if (c.start !== start) return
    g.clearRect(0, 0, c.width, c.height)
    if (a > 55) return
    bits.forEach(([u, v, w], i) => {
      g.save()
      g.globalAlpha = Math.min(1, (55 - a) / 22)
      g.fillStyle = ['#eaa434', '#db674a', '#46a572', '#ad80cb', '#f9d865'][i % 5]
      g.translate(x + u * a, y + v * a + 0.19 * a * a)
      g.rotate(w + a / 6)
      g.fillRect(0, 0, 6, 10)
      g.restore()
    })
    requestAnimationFrame(tick)
  }
  c.start = start
  requestAnimationFrame(tick)
}
function float(el, msg, big = false) {
  if (speed > 4) return
  const r = el.getBoundingClientRect(),
    n = document.createElement('div')
  n.className = 'float' + (big ? ' jack' : '')
  n.textContent = msg
  n.style.left = r.left + r.width * 0.72 + 'px'
  n.style.top = r.top + r.height * 0.36 + 'px'
  document.body.append(n)
  setTimeout(() => n.remove(), 960)
  if (big) burst(r.left + r.width * 0.5, r.top + r.height / 2, 31)
}
function basePrize(k) {
  const [unit, p] = E.rows[s.i]
  return Math.round(unit * p[k] * E.power(s.bank) * (1 + 0.25 * s.u.value) * (1 + 0.12 * s.f.ink))
}
let offer = 25
function sizeChoices() {
  return `<div class="packSizes" role="group" aria-label="Box size">${E.packs
    .map(
      (n) =>
        `<button data-go="size-${n}" aria-pressed="${offer === n}">
      <b>${n} cards</b>
      <strong>${money(E.refill(s, s.i, n))}</strong>
      <small>${E.savings[n] ? 'Save ' + E.savings[n] + '%' : 'Standard'}</small>
     </button>`,
    )
    .join('')}</div>`
}
const currentTheme = () => (s.free.active ? gutter : themes[s.i])
function freeButton(primary = false) {
  return btn('free', icon('can', 21) + 'Free card', primary ? 'primary' : 'secondary')
}
function gutterReceipt() {
  const resume = E.remaining(s, s.i) ? s.i : s.boxes.findIndex((b, i) => E.remaining(s, i))
  const price = E.refill(s, 0, 25)
  const ready = resume >= 0 || s.cash >= price
  const back =
    resume >= 0
      ? btn('open-' + resume, 'Resume ' + themes[resume], 'primary')
      : ready
        ? btn('open-0', 'Lucky Meadow · ' + money(price), 'primary')
        : btn('boxes', 'Boxes', 'secondary')
  return `<div class="checkout gutterReceipt">
   <h3>${icon('coin', 30)} You found ${money(s.free.gross)}</h3>
   <span>${resume >= 0 ? 'Your other cards are waiting.' : ready ? 'You can afford a box of 25 cards.' : money(price - s.cash) + ' more for Lucky Meadow'}</span>
   <div class="actions">${freeButton(!ready)}${back}</div>
 </div>`
}
function checkout() {
  const i = s.i,
    b = s.boxes[i],
    cost = E.refill(s, i, offer),
    broke = s.cash < E.refill(s, 0, 25)
  const first = !b.clears
  const result = b.spent
    ? 'Won ' + money(b.gross) + ' · Box cost ' + money(b.spent)
    : 'Won since update ' + money(b.gross)
  const primary = btn(
    'open-' + i,
    (first ? 'Buy box' : 'Buy again') + ' · ' + money(cost),
    'primary',
    s.cash < cost,
  )
  return `<div class="checkout">
   <h3>${icon(first ? 'box' : 'seal', 32)}${first ? 'Choose your box' : 'Box complete'}</h3>
   <span>${first ? 'Peel all ' + E.tabsPerCard[i] + ' tabs to finish each card.' : result}</span>
   ${sizeChoices()}
   <div class="actions">${broke ? freeButton(true) + btn('boxes', line('grid', 17) + ' Boxes', 'secondary') : primary + freeButton()}</div>
 </div>`
}
function makeCard() {
  clearTimeout(queued)
  const t = currentTheme(),
    card = $('card')
  offer = s.free.active ? 25 : E.packOf(s)
  card.classList.toggle('gutter', s.free.active)
  $('pack').innerHTML = icon(s.free.active ? 'can' : 'box', 53)
  card.style.setProperty('--ink2', t.ink)
  card.innerHTML = `<div class="frame"><div class="banner">${s.free.active ? gutterBanner() : panorama(s.i)}<h2>${t.name}</h2></div>
  <div class="match"><span>✦</span> ${s.free.active ? 2 : E.remaining(s) ? s.boxes[s.i].tabs : E.tabsPerCard[s.i]} tabs per card · Match 3 to win <span>✦</span></div>
  <div class="strips" id="strips"></div>
  <div class="prizes" id="prizes"></div></div>`
  newCard()
}
function newCard() {
  const t = currentTheme(),
    b = E.stock(s),
    { tabs } = E.card(s),
    strips = $('strips')
  if (!E.remaining(s)) {
    strips.innerHTML = '<div id="checkoutBody"></div>'
    return
  }
  strips.dataset.tabs = tabs
  strips.innerHTML = repeat(
    tabs,
    (
      j,
    ) => `<div class="strip" data-index="${j}" role="button" aria-label="Peel strip ${j + 1}" tabindex="0"><div class="reel"></div>
 <div class="cover"><div class="motif">${repeat(9, () => icon(t.symbols[0]))}</div><div class="perfs"></div><span class="handle"><svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="m10 10 10 10-10 10m11-20 10 10-10 10"/></svg></span><b>PULL</b>${line('arrow')}<div class="dots"></div><div class="fold"></div></div></div>`,
  )
  b.faces.forEach((face, j) => {
    if (!face) return
    const el = strips.children[j]
    markRevealed(el)
    if (face === 'old') el.firstChild.textContent = 'Already peeled'
    else {
      paint(el, { symbols: face.split('').map(Number) })
      if (face[0] === face[1] && face[1] === face[2]) el.classList.add('win')
    }
  })
}
function markRevealed(el) {
  el.classList.add('revealed')
  el.tabIndex = -1
  el.setAttribute('aria-disabled', 'true')
  el.setAttribute('aria-label', 'Peeled strip')
}
function percent(chance) {
  return Number((chance * 100).toFixed(2)) + '%'
}
function renderPrizes() {
  const odds = E.nextOdds(s),
    symbols = currentTheme().symbols
  const slots = odds
    .map((entries, j) => {
      const miss = j === 5
      const name = miss ? 'No win' : symbols[j]
      const detail = entries.map(({ amount, chance }) => money(amount) + ' · ' + percent(chance)).join(' / ')
      return `<span class="prize" title="${name} · ${detail}" aria-label="${name} · ${detail}">
    ${miss ? line('close', 24) : icon(name)}
    ${entries.map(({ amount, chance }) => `<b class="${!miss && compact(amount).length > 7 ? 'longPrize' : ''}">${miss ? 'No win' : compact(amount)}</b><small>${percent(chance)}</small>`).join('')}
   </span>`
    })
    .join('')
  const b = s.boxes[s.i]
  const bonus = !s.free.active && b.count + 1 === E.capacity(b) ? E.boxBonus(s) : 0
  html(
    'prizes',
    slots +
      '<button class="odds" data-go="odds" aria-label="Prizes, odds and box rule">' +
      line('info') +
      '</button>' +
      (bonus
        ? '<div class="guarantee">Plus ' + money(bonus) + ' for finishing the box, even on a miss</div>'
        : ''),
  )
}
function peek() {
  // Persist the PRNG position only on a committed tear.
  let state = save.seed
  function rng() {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return state / 4294967296
  }
  const clone = structuredClone(s),
    out = E.draw(clone, rng)
  let a = Math.floor(rng() * 5),
    b = Math.floor(rng() * 5),
    c = Math.floor(rng() * 5)
  if (a === b && b === c) c = (a + 1) % 5
  const symbols = out.k < 0 ? [a, b, c] : [out.k, out.k, out.k]
  return { out, state, symbols, clone }
}
function paint(el, result) {
  el.firstChild.innerHTML = result.symbols.map((j) => icon(currentTheme().symbols[j])).join('<span></span>')
}
function shopBuy(k, manual = true) {
  const cost = E.costs[k][s.u[k]]
  if (!cost || cost > s.rt) return false
  s.rt -= cost
  s.u[k]++

  if (manual) {
    audio.fx('buy')
    toast(upgrades[k][1] + ' • Level ' + s.u[k])
  } else if (speed <= 4) toast('Bought ' + upgrades[k][1])
  return true
}
function guideBuy() {
  const count = E.levels(E.costs)
  for (let k of guide) if (++count[k] > s.u[k] && !shopBuy(k, false)) return
}
function runnerPrefs() {
  return save.order && s.u.order ? save.runner : undefined
}
function finish(el, result, auto) {
  const { out, state, clone } = result
  s = save.s = clone
  save.seed = state
  const { win, gem, complete, bonus, k, m, tag } = out,
    total = win + bonus
  if (!out.cardComplete) {
    const faces = E.stock(s).faces
    const pos = el ? Number(el.dataset.index) : faces.indexOf('')
    faces[pos] = result.symbols.join('')
  }
  const big = k >= 3 || m >= 3 || gem
  save.stats.tabs++
  save.stats.total += total
  save.stats.best = Math.max(save.stats.best, win)
  if (el) {
    paint(el, result)
    markRevealed(el)
    el.style.removeProperty('--peel')
    if (win) el.classList.add('win')
    audio.fx('snap', auto)
    if (total) float(el, (m > 1 ? '×' + m + ' ' : tag ? tag + ' ' : '') + '+' + compact(total), big)
    if (gem) {
      audio.fx('gem')
      toast('+1 Rebirth token!')
      burst(innerWidth / 2, innerHeight * 0.4, 60)
    } else if (win) audio.fx(big ? 'big' : 'win', auto)
  }
  if (s.u.split && save.split) E.autoPay(s, total, runnerPrefs())
  if (save.guide) guideBuy()
  if (out.free && out.cardComplete && !el) newCard()
  if (complete) {
    const i = s.i,
      gross = s.boxes[i].gross,
      newFee = i === s.top && i + 1 < themes.length ? E.unlockFee(s, i + 1) : 0
    if (bonus && speed <= 4) toast('Box bonus +' + compact(bonus))
    if (!victoryReady() && runnerPrefs() && E.restock(s, save.runner)) {
      if (speed <= 4) {
        const cost = s.boxes[s.i].spent
        if (s.i !== i && newFee)
          toast(
            themes[s.i].name +
              ' · Unlock ' +
              money(newFee) +
              ' · ' +
              s.boxes[s.i].cards +
              ' cards ' +
              money(cost),
          )
        else
          toast('Won ' + compact(gross) + ' · Bought ' + s.boxes[s.i].cards + ' cards for ' + compact(cost))
        audio.fx('buy')
      }
    }
    if (el || i !== s.i || !E.remaining(s)) makeCard()
  }
  checkWin()
}
function victoryReady() {
  return !save.victory && s.paid === E.debt && s.boxes[14].clears > 0
}
function checkWin() {
  if (victoryReady()) {
    save.victory = { ...save.stats }
    speed = 1
    persist()
    victory()
    return true
  }
  return false
}
function available() {
  return Array.from(document.querySelectorAll('.strip:not(.revealed)'))
}
function pull(el, auto = false, first = null) {
  if (!el || dialog.open || !E.remaining(s) || el.classList.contains('revealed')) return
  const batch = E.batchSize(s)
  const tear = auto ? E.tearTime(s) / speed : s.u.tap ? 0 : 0.18
  const stack = [el, ...available().filter((x) => x !== el)].slice(0, batch)
  for (let j = 0; j < stack.length; j++) {
    stack[j].style.setProperty('--tear', tear + 's')
    finish(stack[j], (!j && first) || peek(), auto)
    if (!el.isConnected || dialog.open) break
  }
  if (!auto) {
    autoClock = 0
    lock = performance.now() + (s.u.tap ? 760 : 90)
  }
  if (el.isConnected && !available().length) {
    const delay = auto ? Math.min(s.u.tap ? 300 : 575, 820 / E.rate(s)) : s.u.tap ? 760 : 650
    lock = performance.now() + delay / speed
    clearTimeout(queued)
    queued = setTimeout(() => {
      if (el.isConnected) {
        newCard()
        if (s.free.active) render()
      }
    }, delay / speed)
  }
  render()
}
function cancel() {
  if (!drag) return
  const el = drag.el
  el.removeAttribute('style')
  $('card').style.transform = ''
  drag = null
}
function begin(el, e) {
  if (drag || dialog.open || performance.now() < lock || el.classList.contains('revealed')) return
  if (s.u.tap) {
    pull(el)
    return
  }
  const r = el.getBoundingClientRect()
  drag = {
    el,
    x: e.clientX,
    length: Math.min(r.width * 0.76, r.right - e.clientX + r.width * 0.08) * (1 - s.u.edge * 0.2),
    result: peek(),
    p: 0,
    id: e.pointerId,
  }
  drag.length = Math.max(r.width * 0.2, drag.length)
  paint(el, drag.result)
  el.setPointerCapture(e.pointerId)
}
function move(e) {
  if (!drag || drag.id !== e.pointerId) return
  const { el, x, length, result } = drag
  const p = (drag.p = Math.max(0, Math.min(1, (e.clientX - x) / length)))
  audio.tear(p)
  el.style.setProperty('--peel', p * 91 + '%')
  el.style.setProperty('--curl', Math.min(10, p * 36) + '%')
  el.style.setProperty('--moving', 1)
  if (!reduced.matches) $('card').style.transform = `rotate(${p * 0.6}deg) translateY(-${p * 2}px)`
  if (p >= 1) {
    cancel()
    pull(el, false, result)
  }
}
$('card').addEventListener('pointerdown', (e) => {
  const el = e.target.closest('.strip')
  if (el && e.button === 0) {
    e.preventDefault()
    begin(el, e)
  }
})
window.addEventListener('pointermove', move)
window.addEventListener('pointerup', (e) => {
  if (!drag || e.pointerId !== drag.id) return
  move(e)
  if (!drag) return
  const { el, result, p } = drag
  cancel()
  if (p > 0.72) pull(el, false, result)
  else if (p < 0.1) toast('Hold and drag to the right →')
})
window.addEventListener('pointercancel', cancel)
window.addEventListener('blur', cancel)
window.addEventListener('pointerdown', audio.init, true)
function nextMark() {
  return E.marks.find((n) => n > s.bank)
}
function shopRow(k, forever = false) {
  const [pic, name, description] = (forever ? permanents : upgrades)[k],
    level = (forever ? s.f : s.u)[k]
  if (k === 'order' && level)
    return btn(
      'runner',
      '<span class="tile">' +
        icon('box', 34) +
        '</span><span class="copy"><span class="title">Box runner</span><span class="desc">' +
        runnerLabel() +
        '</span></span>' +
        '<span class="runnerState ' +
        (save.order ? 'enabled' : '') +
        '">' +
        (save.order ? 'On' : 'Off') +
        '</span>' +
        line('settings', 21),
      'row',
    )
  const req = forever && E.needs[k],
    locked = req && !s.f[req]
  const arr = (forever ? E.tree : E.costs)[k],
    cost = arr[level],
    ready = !locked && cost <= (forever ? save.sp : s.rt)
  const width = Math.min(E.stock(s).tabs, 1 + s.u.tray)
  const desc = locked
    ? 'Requires ' + permanents[req][1]
    : k === 'tray' && level
      ? 'Up to ' + (level + 1) + ' tabs per drag or auto-peel.'
      : k === 'press'
        ? level
          ? width +
            (width > 1 ? ' tabs' : ' tab') +
            ' per cycle · ' +
            Number(E.rate(s).toFixed(2)) +
            ' tabs/sec.'
          : 'Automatically peel tabs.'
        : description
  return btn(
    (forever ? 'skill-' : 'upgrade-') + k,
    `<span class="tile">${pic === 'hand' ? line(pic, 29) : icon(pic, 34)}</span>
 <span class="copy"><span class="title">${name}${arr.length === 1 ? '' : '<small>Lv. ' + level + '</small>'}</span><span class="desc">${desc}</span></span>
 <span class="price ${ready ? 'ready' : ''}">${locked ? line('lock', 17) : cost ? (forever ? cost + ' SP' : icon('coin', 21) + cost) : line('check', 19)}</span>`,
    'row',
    !ready,
  )
}
function showShop() {
  document.querySelectorAll('nav button').forEach((b) => b.classList.toggle('active', b.dataset.go === view))
  if (view === 'shop') {
    html(
      'list',
      Object.keys(upgrades)
        .map((k) => shopRow(k))
        .join('') +
        `<div class="panel">${btn('guide', save.guide ? 'Auto-upgrade • On' : 'Enable auto-upgrades', 'primary')}<p class="fine">Optional. Spends tokens for you, prioritizing automation and prize growth.</p></div>`,
    )
  } else if (view === 'tree') {
    html(
      'list',
      `<div class="panel"><h3>Forever tree · ${save.sp} SP</h3><p>Each banked gem gives one skill point. These perks survive every rebirth.</p>` +
        ['starter', 'ink', 'magnet']
          .map(
            (root, j) =>
              `<div class="branch">${['Workshop', 'Prosperity', 'Fortune'][j]}</div>${shopRow(root, true)}${Object.keys(
                E.needs,
              )
                .filter((k) => E.needs[k] === root)
                .map((k) => shopRow(k, true))
                .join('')}`,
          )
          .join('') +
        '</div>',
    )
  } else {
    const goal = nextMark()
    html(
      'list',
      `<div class="panel"><div class="big">${icon('gem', 34)}${s.gems} to bank</div>
  ${goal ? `<div class="meter"><div style="width:${Math.min(100, (100 * (s.bank + s.gems)) / goal)}%"></div></div><p>${goal <= s.bank + s.gems ? 'A good time to rebirth!' : 'Aim for ' + (goal - s.bank) + ' gems this run. Every pull has a chance to drop one.'}</p>` : '<p>You’re ready for the final box. Keep going to clear your debt!</p>'}
  ${stat('Banked tokens', s.bank)}${stat('Permanent payout', '×' + E.power(s.bank).toFixed(2) + ' → ×' + E.power(s.bank + s.gems).toFixed(2))}
  ${stat('New skill points', '+' + s.gems)}${stat('Gem chance', (E.drop(s) * 100).toFixed(3) + '%')}
  ${btn('confirmRebirth', 'Rebirth', 'primary', !s.gems)}
  <p class="fine">Rebirth starts over with full debt. Each banked token multiplies payouts by 1.12 up to 52, then adds 2% of that multiplier. A gem is guaranteed within 740 pulls.</p></div>`,
    )
  }
}
function special() {
  const b = s.boxes[s.i],
    i = s.i
  const label = [
    (b.wins % 5) + ' / 5 stamps',
    s.streak ? 'Streak ×2' : 'Chain for ×2',
    'Wild waves',
    '25% triple',
    (b.misses % 3) + ' / 3 misses',
    'Express in ' + (50 - (b.count % 50)),
    'Double in ' + (7 - (b.count % 7)),
    '20% echo',
    'Pot +' + compact(b.pot * basePrize(0)),
    'Second pick',
    'Next win ×' + 2 ** Math.min(2, s.streak),
    'Bonus in ' + (3 - (b.count % 3)),
    'Flip in ' + Math.max(1, 3 - s.miss),
    (b.wins % 4) + ' / 4 wins',
    '10% quintuple',
  ][i]
  html(
    'special',
    s.done && E.remaining(s)
      ? icon(
          [
            'seal',
            'apple',
            'drop',
            'ticket',
            'mushroom',
            'bell',
            'bee',
            'fish',
            'star',
            'leaf',
            'flame',
            'moon',
            'sun',
            'crown',
            'gem',
          ][i],
          24,
        ) +
          '<span>' +
          label +
          '</span>'
      : '',
  )
  $('special').title = themes[i].rule
}
function render() {
  if (s.free.active) {
    html('special', '')
    $('special').title = ''
  } else special()
  renderPrizes()
  put('cash', compact(s.cash))
  $('cash').title = money(s.cash)
  put('tokens', s.rt)
  put('gems', s.gems)
  html('sound', line(save.mute ? 'mute' : 'sound', 22))
  $('sound').setAttribute('aria-label', save.mute ? 'Unmute audio' : 'Mute audio')
  put('debt', money(E.debt - s.paid))
  const last = E.threshold(s.earned)
  $('progress').style.width =
    (s.paid === E.debt ? 100 : (100 * (s.paid - last)) / (E.threshold(s.earned + 1) - last)) + '%'
  const next = E.threshold(s.earned + 1) - s.paid
  html(
    'next',
    next
      ? icon('coin', 27) + '<span>Next token<b>Pay ' + compact(next) + '</b></span>'
      : icon('seal', 28) + 'Paid off',
  )
  put('pay', next ? 'Pay debt' : save.endless ? 'Endless mode' : 'Final goal')
  if (s.free.active) renderSingle()
  else renderBox(next)
  renderTools()
}
function renderSingle() {
  const left = E.remaining(s)
  html('number', 'Free card')
  html('remaining', left ? 'Single · ' + (2 - s.free.count) + ' of 2 tabs left' : 'Single · Finished')
  if (!left && $('checkoutBody')) html('checkoutBody', gutterReceipt())
  html(
    'boxLevel',
    btn('odds', line('info', 18) + ' Card odds', 'levelLink') +
      '<span>Guaranteed <b>$1–$10</b> per card</span>',
  )
  html(
    'hint',
    left
      ? s.u.press && save.press
        ? 'Auto-peeling this single card'
        : s.u.tap
          ? 'Tap both tabs to reveal your finds'
          : 'Drag each tab to the right ' + line('arrow', 20)
      : 'One card at a time · No box required',
  )
}
function renderBox(next) {
  html('number', `Box ${String(s.i + 1).padStart(2, 0)} <small>/ 15</small>`)
  const refillSize = E.runnerSize(s, runnerPrefs())
  const left = E.remaining(s),
    b = s.boxes[s.i]
  html(
    'remaining',
    `<div class="ticks">${repeat(14, (j) => '<b class="' + (j >= (14 * left) / b.cards ? 'off' : '') + '"></b>')}</div>${left ? left + ' / ' + b.cards + ' cards left' : s.boxes[s.i].clears ? 'Empty' : 'Ready to buy'}`,
  )
  let hint = line('hand', 24) + ' Drag each tab to the right ' + line('arrow', 20)
  if (s.u.tap) hint = line('hand') + ' Tap a tab to peel it'
  if (s.u.press && save.press)
    hint = icon('robot', 26) + ' Auto-peeling · ' + Number(E.rate(s).toFixed(2)) + ' tabs/sec'
  if (s.done > 1 && s.cash >= next && next && !s.u.press)
    hint = btn('pay', icon('coin', 24) + 'Pay debt to earn run tokens')
  if (s.rt >= 3 && !s.u.press)
    hint = btn('upgrade-press', icon('robot', 24) + 'Hire an auto-peeler for 3 tokens')
  if (s.u.press && !s.u.split && save.guide) hint = btn('pay', 'Pay down debt to unlock auto-pay →')
  const tier = s.top + 1
  const fee = tier < themes.length ? E.unlockFee(s, tier) : 0
  const nextOffer =
    tier < themes.length && s.cash >= (fee || E.refill(s, tier, 25))
      ? btn('boxes', (fee ? 'Unlock ' : 'Buy ') + themes[tier].name + ' →')
      : ''
  if (nextOffer && !(save.order && s.u.order && s.i === s.top)) hint = nextOffer
  if (nextMark() && s.gems + s.bank >= nextMark() && s.top < 14)
    hint = btn('rebirth', icon('gem', 24) + ' Ready to rebirth')
  if (s.top === 14 && !save.endless)
    hint = s.boxes[14].clears
      ? 'Final box cleared · Pay off your debt!'
      : 'Clear Fortune Falls and pay off your debt'
  if (left && E.card(s).used && !(s.u.press && save.press)) {
    const { tabs, used } = E.card(s)
    hint = line('hand', 22) + ' Finish this card · ' + used + ' of ' + tabs + ' tabs peeled'
  }
  if (!left) {
    // The price and recovery option can change from payments or Wholesale.
    html('checkoutBody', checkout())
    hint =
      s.cash < E.refill(s, 0, 25)
        ? 'Try a free card · Win $1–$10 per card'
        : s.cash < E.refill(s, s.i, offer)
          ? s.cash >= E.refill(s, s.i, 25)
            ? 'Choose a smaller box or save up for this size'
            : btn('boxes', 'Choose a cheaper box or resume one →')
          : s.boxes[s.i].clears
            ? 'Choose a size to restock ' + themes[s.i].name
            : 'Buy your first box, then drag the tabs to play'
    if (nextOffer) hint = nextOffer
  }
  html('hint', hint)
  html(
    'boxLevel',
    btn(
      'odds',
      icon('clover', 20) +
        'Level ' +
        s.boxes[s.i].level +
        ' · ' +
        E.matchChance(s).toFixed(1) +
        '% base ' +
        line('up', 15),
      'levelLink',
    ) +
      (left
        ? '<span>Refill · ' + refillSize + ' cards <b>' + money(E.refill(s, s.i, refillSize)) + '</b></span>'
        : '<span><b>' +
          (E.refill(s, s.i, offer) / offer).toLocaleString('en-US', { style: 'currency', currency: 'USD' }) +
          '</b> per card</span>'),
  )
}
function renderTools() {
  html(
    'tools',
    ['press', 'order', 'split']
      .filter((k) => s.u[k])
      .map((k) =>
        k === 'order'
          ? `<span class="runnerTools"><button data-go="toggle-order" role="switch" aria-checked="${save.order}" class="${save.order ? 'on' : ''}">Box runner <b>${save.order ? 'On' : 'Off'}</b></button><button data-go="runner" aria-label="Box runner settings" title="Box runner settings" class="${save.order ? 'on' : ''}">${line('settings', 16)}</button></span>`
          : btn(
              'toggle-' + k,
              (save[k] ? line('check', 14) : '○') + { press: 'Peeler', split: 'Auto-pay' }[k],
              save[k] ? 'on' : '',
            ),
      )
      .join('') +
      (s.u.press
        ? btn('guide', (save.guide ? line('check', 14) : '○') + 'Auto-upgrade', save.guide ? 'on' : '')
        : ''),
  )
  showShop()
}
function modal(title, content, forced = false) {
  cancel()
  $('content').innerHTML =
    (forced ? '' : btn('close', line('close', 24), 'close')) + '<h2>' + title + '</h2>' + content
  if (!forced) $('content').firstChild.setAttribute('aria-label', 'Close')
  if (!dialog.open) dialog.showModal()
  $('content').scrollTop = 0
}
function stats(o) {
  return (
    stat('Time played', time(o.seconds)) +
    stat('Tabs pulled', o.tabs.toLocaleString('en-US')) +
    stat('Cash earned', money(o.total)) +
    stat('Rebirths', o.runs) +
    stat('Biggest pull', money(o.best))
  )
}
function victory() {
  render()
  modal(
    'Debt free!',
    `<div class="ribbon">${icon('crown', 78)}</div><p>You cleared Fortune Falls and paid every last dollar. The desk is yours!</p>${stats(save.victory)}${btn('endless', 'Continue in Endless Mode', 'primary')}`,
    true,
  )
  audio.fx('victory')
  burst(innerWidth / 2, innerHeight * 0.36, 100)
}
function runnerLabel() {
  const { size, smaller } = save.runner
  return (
    (size ? size + ' cards' : 'Repeat last size') +
    ' · ' +
    (smaller && size !== 25 ? 'Smaller sizes allowed' : 'Exact size only')
  )
}
function runnerSettings() {
  const { size, smaller } = save.runner
  const target = E.runnerSize(s, save.runner)
  const toggle = (id, title, active) =>
    `<button class="runnerSwitch" data-go="runner-${id}" role="switch" aria-checked="${active}">${title}<span>${active ? 'On' : 'Off'}<i></i></span></button>`
  modal(
    'Box runner',
    toggle('power', 'Buy when a box runs out', save.order) +
      '<h3>Preferred size</h3>' +
      '<div class="runnerSizes" role="group" aria-label="Preferred box size">' +
      [0, ...E.packs]
        .map(
          (n) =>
            `<button data-go="runner-${n}" aria-pressed="${size === n}">${n ? n + ' cards' : 'Repeat'}</button>`,
        )
        .join('') +
      '</div>' +
      '<p class="fine">' +
      (size
        ? 'Use this size for refills and new themes.'
        : 'Repeat your last size for this theme. Start new themes with 25 cards.') +
      '</p>' +
      toggle('smaller', 'Allow smaller boxes', smaller) +
      '<p class="fine">' +
      (size === 25
        ? '25 cards is the smallest size. This setting applies to larger sizes.'
        : smaller
          ? 'Try smaller sizes if needed, largest first.'
          : 'Stop if the chosen size is too expensive.') +
      '</p>' +
      '<div class="runnerNote">' +
      stat(themes[s.i].name + ' · ' + target + ' cards', money(E.refill(s, s.i, target))) +
      '<p class="fine">The runner tries the next theme first if it can pay the unlock fee and the box price. Otherwise it refills. Free cards stay manual.</p></div>' +
      btn('close', 'Done', 'primary'),
  )
}
function boxes() {
  const midCard = E.card(s).used > 0
  modal(
    'Your boxes',
    (s.u.order
      ? btn('runner', line('settings', 17) + ' Box runner · ' + (save.order ? 'On' : 'Off'), 'levelLink')
      : '') +
      '<p>Unlock a theme once per run. Cards are sold separately. Resume unfinished boxes for free.</p>' +
      (midCard ? '<p class="lowCash">Finish your current card before switching boxes.</p>' : '') +
      (midCard || (s.free.active && E.remaining(s))
        ? ''
        : btn(
            'free',
            icon('can', 30) +
              '<span class="copy"><span class="title">Free card</span><span class="desc">Gutter Luck · One card · 2 tabs</span></span><span class="price ready">$0</span>',
            'row freeOffer',
          )) +
      '<div class="shopChoices">' +
      stat('Cash', money(s.cash)) +
      '</div>' +
      themes
        .map((t, i) => {
          const locked = i > s.top + 1,
            left = E.remaining(s, i),
            fee = E.unlockFee(s, i)
          const current = !s.free.active && i === s.i && left
          let action,
            info,
            command = 'offers-' + i,
            disabled = false
          if (locked) {
            action = line('lock', 16)
            info = 'Locked'
            disabled = true
          } else if (fee) {
            command = 'unlock-' + i
            action = '<small>Unlock</small>' + money(fee)
            info = 'Fee only · No cards'
            disabled = s.cash < fee
          } else if (left) {
            command = 'open-' + i
            action = current ? 'Playing' : 'Resume'
            info = left + ' / ' + s.boxes[i].cards + ' cards left'
            disabled = !!current || midCard
          } else {
            action = '<small>Boxes from</small>' + money(E.refill(s, i, 25))
            info = i > s.top ? 'Unlocked' : 'Level ' + s.boxes[i].level
          }
          const tabs = left ? s.boxes[i].tabs : E.tabsPerCard[i]
          return btn(
            command,
            `<span class="tile" style="background:${t.light}">${icon(t.symbols[0], 32)}</span><span class="copy"><span class="title">${i + 1}. ${t.name}</span><span class="desc">${info} · ${tabs} tabs/card</span></span><span class="price ${disabled ? '' : fee ? 'ready' : 'inStock'}">${action}</span>`,
            'row boxRow',
            disabled,
          )
        })
        .join(''),
  )
  if (s.i > 3) $('content').scrollTop = (s.i - 1) * $('content').querySelector('.row').offsetHeight
}
function boxOffers(i) {
  if (E.unlockFee(s, i) || E.remaining(s, i)) return
  const theme = themes[i],
    b = s.boxes[i],
    midCard = E.card(s).used > 0
  const need = E.refill(s, i, 25) - s.cash
  const status = b.unlockPaid ? 'Unlocked this run · ' + money(b.unlockPaid) + ' paid' : 'Unlocked this run'
  const warning = midCard
    ? 'Finish your current card before buying.'
    : need > 0
      ? 'You need ' + money(need) + ' more for 25 cards. Come back anytime this run.'
      : ''
  modal(
    theme.name,
    `<div class="feePaid"><span class="tile" style="background:${theme.light}">${icon(theme.symbols[0], 32)}</span>${status}</div>` +
      stat('Cash available', money(s.cash)) +
      '<h3>Buy a box</h3><p class="fine">' +
      E.tabsPerCard[i] +
      ' tabs per card · Choose a size to buy now.</p>' +
      E.packs
        .map((n) => {
          const cost = E.refill(s, i, n),
            disabled = midCard || s.cash < cost
          const savings = E.savings[n] ? 'Save ' + E.savings[n] + '%' : 'Standard price'
          return btn(
            'buy-' + i + '-' + n,
            `<span class="copy"><span class="title">${n} cards</span><span class="desc">${savings}</span></span><span class="price ${disabled ? '' : 'ready'}">Buy · ${money(cost)}</span>`,
            'row purchaseRow',
            disabled,
          )
        })
        .join('') +
      (warning ? '<p class="lowCash">' + warning + '</p>' : '') +
      btn('boxes', 'Back to boxes', 'levelLink'),
  )
}
function odds() {
  if (s.free.active) {
    modal(
      gutter.name,
      '<p>' +
        gutter.rule +
        '</p>' +
        E.nextOdds(s)
          .map(([entry], k) =>
            stat(
              k === 5 ? 'No win' : icon(gutter.symbols[k], 30) + money(entry.amount),
              percent(entry.chance),
            ),
          )
          .join('') +
        stat('Gem drop', s.dry >= 739 ? '100%' : (E.drop(s) * 100).toFixed(3) + '%') +
        btn('close', 'Back to card', 'primary'),
    )
    return
  }
  const size = E.remaining(s) ? E.runnerSize(s, runnerPrefs()) : offer
  const t = themes[s.i],
    b = s.boxes[s.i]
  const cost = E.levelCost(s)
  const current = [
    'Stamps: ' + (b.wins % 5) + '/5',
    'Streak: ' + s.streak,
    '',
    '',
    'Misses: ' + (b.misses % 3) + '/3',
    'Express in ' + (50 - (b.count % 50)) + ' pulls',
    'Double in ' + (7 - (b.count % 7)) + ' pulls',
    '',
    'Pot: ' + money(b.pot * E.rows[s.i][0]) + ' before upgrades',
    '',
    'Streak: ' + s.streak,
    '',
    '',
    'Wins: ' + (b.wins % 4) + '/4',
    '',
  ][s.i]
  modal(
    t.name,
    stat('Level ' + b.level + ' · Base match chance', E.matchChance(s).toFixed(1) + '%') +
      (cost
        ? `<button class="primary" data-go="level" ${s.rt < cost ? 'disabled' : ''}>Level up to ${(E.matchChance(s) + 4).toFixed(1)}% · ${icon('coin', 22)} ${cost}</button><div class="fine">Applies only to ${t.name} until rebirth. You have ${s.rt} run tokens.</div>`
        : '<p>Maximum level for this run.</p>') +
      `<p>${t.rule} ${E.remaining(s) ? current : ''}</p><p class="fine">Next tab odds include streaks, safety net and special rules. Box bonuses and gem drops are separate.</p>` +
      E.nextOdds(s)
        .map((entries, j) => {
          const k = t.symbols[j]
          return stat(
            k ? icon(k, 31) + k[0].toUpperCase() + k.slice(1) : line('close', 25) + 'No win',
            entries.map(({ amount, chance }) => percent(chance) + ' · ' + money(amount)).join('<br>'),
          )
        })
        .join('') +
      (b.unlockPaid ? stat('Unlock paid this run', money(b.unlockPaid)) : '') +
      stat('Replacement · ' + size + ' cards', money(E.refill(s, s.i, size))) +
      stat('Gem drop', s.dry >= 739 ? '100%' : (E.drop(s) * 100).toFixed(3) + '%') +
      btn('boxes', 'Browse boxes', 'primary'),
  )
}
function payDialog() {
  if (s.paid === E.debt) return goal()
  const max = Math.min(s.cash, E.debt - s.paid),
    next = E.threshold(s.earned + 1) - s.paid
  const amounts = [10, 100, 1000, 10000]
  while (amounts.at(-1) * 10 <= max) amounts.push(amounts.at(-1) * 10)
  const preset = (x, label) => btn('preset-' + x, label, 'preset', !x || x > max)
  modal(
    'Pay debt',
    stat('Cash', money(s.cash)) +
      stat('Debt left', money(E.debt - s.paid)) +
      `<label for="paymentAmount" class="amountLabel">Payment amount</label>
    <div class="amountInput"><span>$</span><input id="paymentAmount" inputmode="numeric" autocomplete="off" maxlength="18" placeholder="Enter amount"></div>
    <div class="presets">${amounts.map((x) => preset(x, money(x))).join('')}</div>
    <div class="shortcuts">${preset(next, 'Next token · ' + money(next))}${preset(Math.floor(max / 2), 'Half')}${preset(max, 'All')}</div>
    <div id="estimate" aria-live="polite"></div>
    <button class="primary" id="submitPayment" data-go="amount"></button>`,
  )
  const input = $('paymentAmount')
  input.value = max ? String(Math.min(next, max)) : ''
  input.oninput = paymentEstimate
  input.onkeydown = (e) => {
    if (e.key === 'Enter' && !e.repeat) {
      e.preventDefault()
      $('submitPayment').click()
    }
  }
  input.onfocus = () => input.select()
  paymentEstimate()
}
function paymentEstimate() {
  const raw = $('paymentAmount').value.trim()
  $('paymentAmount').previousElementSibling.hidden = raw.startsWith('$')
  const x = /^\$?(?:\d+|\d{1,3}(?:,\d{3})+)$/.test(raw) ? Number(raw.replace(/[$,]/g, '')) : 0
  const error = !s.cash
    ? 'Earn cash to make a payment.'
    : !Number.isSafeInteger(x) || x <= 0
      ? 'Enter a positive whole dollar amount.'
      : x > s.cash
        ? 'That’s more cash than you have.'
        : x > E.debt - s.paid
          ? 'That exceeds the remaining debt.'
          : ''
  const submit = $('submitPayment')
  submit.disabled = !!error
  submit.textContent = error ? 'Pay debt' : 'Pay ' + money(x)
  for (const chip of document.querySelectorAll('.preset'))
    chip.classList.toggle('selected', !error && chip.dataset.go === 'preset-' + x)
  if (error) {
    put('estimate', error)
    return 0
  }
  const preview = { cash: s.cash, paid: s.paid, rt: s.rt, earned: s.earned }
  E.pay(preview, x)
  const reserve = s.free.active
    ? E.refill(s, 0, 25)
    : E.remaining(s)
      ? E.refill(s, s.i, E.runnerSize(s, runnerPrefs()))
      : E.refill(s, s.i, offer)
  $('estimate').innerHTML =
    stat('Cash after payment', money(preview.cash)) +
    stat('Run tokens earned', '+' + (preview.rt - s.rt)) +
    (preview.cash < reserve && !(preview.paid === E.debt && s.boxes[14].clears)
      ? '<div class="lowCash">You’ll have less than ' + money(reserve) + ' for the next box.</div>'
      : '')
  return x
}
function goal() {
  modal(
    'How to win',
    `<p>You owe ${money(E.debt)}. Peel tabs, match three symbols on a strip, and use your cash to open better boxes. Unlock a theme once per run, then buy 25, 50 or 100 cards separately. The size discount applies to cards only. Every card in a box has the same number of tabs. Finish all of them before moving on. Larger sizes save 5% or 10% on cards. Use the switch under the card to turn Box runner on or off. Its gear lets you choose the size and allow smaller purchases. The runner tries to unlock the next theme before refilling your highest box. Spend run tokens on a box’s level to improve its odds. Short on cash? Pick up a free Gutter Luck card in Boxes. Peel both tabs to earn $1–$10, then take another or buy a box.</p>
 <p>Pay down debt to earn run tokens. Your first tokens can buy an auto-peeler. Turn on auto-upgrades under the ticket to let it shop for you.</p>
 <p>When progress slows, rebirth to bank rare gems and spend skill points in Forever. Aim for 10 gems on your first run.</p>
 ${stat('Box 15 cleared', s.boxes[14].clears ? 'Yes' : 'No')}${stat('Debt paid', money(s.paid))}${btn('close', 'Back to the desk', 'primary')}`,
  )
}
function settings() {
  modal(
    'Settings',
    `<label class="stats">Volume<input type="range" id="volume" min="0" max="100" value="${save.volume * 100}"></label>
 <div class="switches">${btn('sound', save.mute ? 'Unmute' : 'Mute')}${btn('goal', 'How to play')}</div>
 ${btn('stats', 'View statistics', 'secondary')}
 <h3>Save game</h3><p class="fine">${storageOK ? 'Autosaves on this device every four seconds.' : 'Local saves unavailable. Export before closing.'} Export a file to switch browsers or devices.</p>
 <div class="switches">${btn('export', 'Export')}${btn('import', 'Import')}</div>
 <input type="file" accept=".json,application/json" hidden id="file">
 ${btn('reset', 'Hard reset', 'danger')}`,
  )
  $('volume').oninput = (e) => {
    save.volume = e.target.value / 100
    save.mute = false
    audio.volume()
    render()
  }
  $('file').onchange = async (e) => {
    let file = e.target.files[0]
    if (!file) return
    try {
      if (file.size > 1000000) throw Error()
      pending = decode(await file.text())
      modal('Replace this save?', stats(pending.stats) + btn('load', 'Import and replace', 'primary'))
    } catch {
      modal('Import failed', '<p>Choose a valid Paper Luck JSON save. Your game is unchanged.</p>')
    }
  }
}
let pending
function restore(v) {
  save = v
  s = save.s
  speed = 1
  lock = autoClock = 0
  view = 'shop'
  cancel()
  audio.volume()
  dialog.close()
  makeCard()
  render()
  persist()
  if (save.victory && !save.endless) victory()
}
function rebirth() {
  let n = s.gems
  if (!n) return
  autoClock = 0
  save.sp += n
  save.stats.runs++
  s = save.s = E.start(s.f, s.bank + n)
  save.press = save.split = true
  if (runnerPrefs()) E.restock(s, save.runner)
  if (save.guide) guideBuy()
  dialog.close()
  makeCard()
  select('tree')
  render()
  persist()
  audio.fx('gem')
  toast('Reborn • +' + n + ' skill points')
}
function select(page) {
  if (view !== page) $('list').scrollTop = 0
  view = page
  showShop()
  if (innerWidth <= 900 && page === 'rebirth') $('list').scrollIntoView({ block: 'center' })
}
function debug() {
  modal(
    'Test bench',
    `<p>Changes affect this save. Export a backup first.</p><div class="switches">${[1, 4, 60, 600].map((v) => btn('speed-' + v, v + '×', v === speed ? 'selected' : '')).join('')}</div>
 ${btn('cash', '+ $10 billion', 'primary')}${btn('resources', '+ 250 run tokens & 12 gems', 'primary')}${btn('finish', 'Unlock final box', 'primary')}`,
  )
}
function command(id) {
  const [cmd, key, quantity] = id.split('-')
  if (drag) cancel()
  switch (cmd) {
    case 'shop':
    case 'tree':
    case 'rebirth':
      select(cmd)
      break
    case 'goal':
      goal()
      break
    case 'stats':
      modal(
        'Your stats',
        stats(save.stats) +
          stat('Cash on hand', money(s.cash)) +
          stat('Current run', s.done.toLocaleString('en-US') + ' pulls') +
          stat('Banked gems', s.bank),
      )
      break
    case 'tokens':
      modal(
        'Run tokens',
        '<p>Pay debt to earn one token for every $10 of your first $100. After that, every doubling of your total payment earns eight more.</p><p>Spend tokens on upgrades for this run. Rebirth resets them.</p>' +
          stat('Tokens held', s.rt) +
          stat('Next token', s.paid === E.debt ? 'All earned' : money(E.threshold(s.earned + 1) - s.paid)) +
          btn('pay', 'Pay debt', 'primary'),
      )
      break
    case 'boxes':
      boxes()
      break
    case 'odds':
      odds()
      break
    case 'level':
      if (E.levelUp(s)) {
        audio.fx('buy')
        odds()
      }
      break
    case 'free':
      if (E.takeFree(s)) {
        dialog.close()
        makeCard()
        autoClock = 0
        audio.fx('buy')
      }
      break
    case 'unlock':
      if (E.unlock(s, +key)) {
        audio.fx('buy')
        boxOffers(+key)
      }
      break
    case 'offers':
      boxOffers(+key)
      break
    case 'size':
      if (E.packs.includes(+key)) offer = +key
      break
    case 'buy':
    case 'open': {
      if (cmd === 'buy') offer = +quantity
      // The single-ticket receipt always offers the smallest starter box.
      if (s.free.active && !dialog.open) offer = 25
      const cost = E.price(s, +key, offer)
      if (E.open(s, +key, offer)) {
        dialog.close()
        makeCard()
        autoClock = 0
        audio.fx('buy')
        toast((cost ? 'Bought ' : 'Resumed ') + themes[s.i].name + (cost ? ' · −' + money(cost) : ''))
      }
      break
    }
    case 'guide':
      save.guide = !save.guide
      if (save.guide) guideBuy()
      break
    case 'runner': {
      if (!s.u.order) break
      if (key === 'power') save.order = !save.order
      else if (key === 'smaller') save.runner.smaller = !save.runner.smaller
      else if (key && [0, ...E.packs].includes(+key)) save.runner.size = +key
      runnerSettings()
      if (key)
        $('content')
          .querySelector('[data-go="' + id + '"]')
          ?.focus({ preventScroll: true })
      break
    }
    case 'toggle':
      save[key] = !save[key]
      if (key === 'order')
        toast(save.order ? 'Box runner on · ' + runnerLabel() : 'Box runner off · Buy your next box manually')
      break
    case 'upgrade':
      shopBuy(key)
      break
    case 'skill': {
      const n = E.tree[key][s.f[key]]
      if (n <= save.sp && (!E.needs[key] || s.f[E.needs[key]])) {
        save.sp -= n
        s.f[key]++
        audio.fx('buy')
        if (key === 'starter') s.u.press = Math.max(1, s.u.press)
        if (key === 'binder') s.u.order = s.u.split = 1
        if (key === 'purse') s.rt += 3
        if (save.guide) guideBuy()
      }
      break
    }
    case 'confirmRebirth':
      modal(
        'Start a new run?',
        `<p>Bank ${s.gems} rebirth tokens for ${s.gems} skill points and a permanent ×${E.power(s.bank + s.gems).toFixed(2)} total payout multiplier.</p><p>Your cash, boxes, repayments, run tokens and run upgrades will reset. Forever skills and lifetime stats stay.</p>${btn('restart', 'Rebirth now', 'primary')}`,
      )
      break
    case 'restart':
      rebirth()
      break
    case 'endless':
      save.endless = true
      dialog.close()
      break
    case 'pay':
      payDialog()
      break
    case 'preset':
      $('paymentAmount').value = key
      paymentEstimate()
      return
    case 'amount': {
      const amount = paymentEstimate()
      if (!amount) return
      const old = s.rt,
        x = E.pay(s, amount)
      dialog.close()
      audio.fx('pay')
      toast('Paid ' + money(x) + (s.rt > old ? ' • +' + (s.rt - old) + ' run tokens' : ''))
      if (save.guide) guideBuy()
      checkWin()
      break
    }
    case 'sound':
      save.mute = !save.mute
      audio.volume()
      if (dialog.open) settings()
      break
    case 'settings':
      settings()
      break
    case 'export': {
      const a = document.createElement('a')
      a.href = URL.createObjectURL(new Blob([JSON.stringify(save)], { type: 'application/json' }))
      a.download = 'paper-luck.json'
      a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 5000)
      break
    }
    case 'import':
      $('file').click()
      break
    case 'load':
      restore(pending)
      break
    case 'reset':
      modal(
        'Erase all progress?',
        '<p>This permanently deletes all runs, skills and stats on this device. Export first if you want a backup.</p>' +
          btn('erase', 'Erase everything', 'danger'),
      )
      break
    case 'erase':
      restore(fresh())
      break
    case 'close':
      dialog.close()
      break
    case 'speed':
      speed = +key
      dialog.close()
      newCard()
      break
    case 'cash':
      s.cash += 1e10
      dialog.close()
      break
    case 'resources':
      s.rt += 250
      s.gems += 12
      dialog.close()
      break
    case 'finish':
      s.free.active = false
      s.top = s.i = 14
      Object.assign(s.boxes[14], { count: 0, cards: 25, tabs: E.tabsPerCard[14], faces: ['', '', '', ''] })
      dialog.close()
      makeCard()
      break
  }
  render()
  persist()
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-go]')
  if (b && !b.disabled) command(b.dataset.go)
  if (e.target === dialog && (!save.victory || save.endless)) dialog.close()
})
dialog.oncancel = (e) => {
  if (save.victory && !save.endless) e.preventDefault()
}
window.addEventListener('keydown', (e) => {
  if (e.ctrlKey && e.shiftKey && e.code === 'KeyD' && !dialog.open) {
    e.preventDefault()
    debug()
    return
  }
  if ((e.code === 'Space' || e.code === 'Enter') && e.target.matches('.strip') && !e.repeat) {
    e.preventDefault()
    audio.init()
    if (!drag && performance.now() >= lock && !e.target.classList.contains('revealed')) pull(e.target)
  }
})
function tick(now) {
  const dt = Math.min(0.5, (now - stamp) / 1000)
  stamp = now
  if (!document.hidden && !dialog.open) {
    save.stats.seconds += dt * speed
    if (save.press && s.u.press && !drag && E.remaining(s)) {
      // Track elapsed seconds so each batch pays its own loading and tear time.
      autoClock += dt * speed
      if (now >= lock) {
        let changed = false
        while (!dialog.open && E.remaining(s)) {
          const count = E.batchSize(s),
            seconds = E.cycleTime(s, count)
          if (autoClock < seconds) break
          if (speed <= 4) {
            const el = available()[0]
            if (el) {
              autoClock = Math.min(seconds, autoClock - seconds)
              pull(el, true)
            }
            break
          }
          autoClock -= seconds
          for (let j = 0; j < count && !dialog.open; j++) finish(null, peek(), true)
          changed = true
        }
        if (changed) {
          if (E.remaining(s)) newCard()
          render()
        }
      }
    } else autoClock = 0
  }
  if (now - lastSave > 4000) {
    lastSave = now
    persist()
  }
  requestAnimationFrame(tick)
}
document.addEventListener('visibilitychange', () => {
  cancel()
  stamp = performance.now()
  persist()
})
window.addEventListener('pagehide', persist)
makeCard()
render()
if (save.victory && !save.endless) victory()
requestAnimationFrame(tick)
