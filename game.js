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
  order: ['box', 'Box runner', 'Buy the next box on refill.'],
  split: ['book', 'Auto-pay', 'Pay 20% of wins. Box 15 pays all.'],
  tray: ['tray', 'Wide tray', 'Peel one more strip per drag.'],
  tap: ['hand', 'Instant open', 'Tap a strip to pop it open.'],
  luck: ['clover', 'Lucky charm', '+2.5% chance to match.'],
  weight: ['star', 'Loaded ink', '+1.7% chance of mid-tier matches.'],
  pity: ['heart', 'Safety net', 'Win after 4, then 2 misses.'],
  combo: ['flame', 'Hot streak', '+8% per extra win, up to four.'],
  bonus: ['seal', 'Box bonus', 'Earn a reward on every refill.'],
  sale: ['ticket', 'Wholesale', '7% cheaper box unlocks.'],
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
    version: 1,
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
  const data = JSON.parse(raw),
    v = validate(data),
    s = v.s
  if (
    v.version !== 1 ||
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
  if (s.boxes.some((b, i) => !Number.isInteger(b.count) || b.count >= E.sizes[i])) throw Error()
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
$('pack').innerHTML = icon('box', 53)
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
function makeCard() {
  const t = themes[s.i],
    card = $('card')
  card.style.setProperty('--ink2', t.ink)
  card.innerHTML = `<div class="frame"><div class="banner">${panorama(s.i)}<h2>${t.name}</h2></div>
 <div class="match"><span>✦</span> Match 3 to win <span>✦</span></div>
 <div class="strips">${repeat(
   3,
   (
     j,
   ) => `<div class="strip" role="button" aria-label="Peel strip ${j + 1}" tabindex="0"><div class="reel"></div>
 <div class="cover"><div class="motif">${repeat(9, () => icon(t.symbols[0]))}</div><div class="perfs"></div><span class="handle"><svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="m10 10 10 10-10 10m11-20 10 10-10 10"/></svg></span><b>PULL</b>${line('arrow')}<div class="dots"></div><div class="fold"></div></div></div>`,
 )}</div>
 <div class="prizes" id="prizes"></div></div>`
  renderPrizes()
}
function renderPrizes() {
  $('prizes').classList.toggle('dense', basePrize(4) >= 10000 || basePrize(0) >= 100)
  $('prizes').innerHTML =
    themes[s.i].symbols
      .map((k, j) => `<span class="prize">${icon(k)}${compact(basePrize(j))}</span>`)
      .join('') + btn('odds', line('info'), 'odds')
  $('prizes').lastElementChild.setAttribute('aria-label', 'Prizes, odds and box rule')
}
function newCard() {
  document.querySelectorAll('.strip').forEach((el) => {
    el.className = 'strip'
    el.removeAttribute('style')
    el.firstChild.replaceChildren()
  })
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
  el.firstChild.innerHTML = result.symbols.map((j) => icon(themes[s.i].symbols[j])).join('<span></span>')
}
function shopBuy(k, manual = true) {
  const cost = E.costs[k][s.u[k]]
  if (!cost || cost > s.rt) return false
  s.rt -= cost
  s.u[k]++
  if (k === 'value') renderPrizes()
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
function finish(el, result, auto) {
  const { out, state, clone } = result
  s = save.s = clone
  save.seed = state
  const { win, gem, complete, bonus, k, m, tag } = out,
    total = win + bonus
  const big = k >= 3 || m >= 3 || gem
  save.stats.tabs++
  save.stats.total += total
  save.stats.best = Math.max(save.stats.best, win)
  if (speed <= 4) {
    paint(el, result)
    el.classList.add('revealed')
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
  if (s.u.split && save.split) E.pay(s, s.top === 14 ? s.cash : 0.2 * total)
  if (save.guide) guideBuy()
  if (complete) {
    if (bonus && speed <= 4) toast('Box bonus +' + compact(bonus))
    if (save.order && s.u.order && s.i === s.top && s.i < 14 && E.open(s, s.i + 1)) {
      toast('Opened ' + themes[s.i].name)
      makeCard()
      audio.fx('buy')
    } else if (speed <= 4 && !bonus) toast('Box cleared • Free refill')
  }
  checkWin()
}
function checkWin() {
  if (!save.victory && s.paid === E.debt && s.boxes[14].clears) {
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
  if (!el || dialog.open) return
  const batch = auto ? 1 : 1 + s.u.tray
  const stack = [el, ...available().filter((x) => x !== el)].slice(0, batch)
  for (let j = 0; j < stack.length; j++) {
    finish(stack[j], (!j && first) || peek(), auto)
    if (!el.isConnected || dialog.open) break
  }
  if (!auto) {
    autoClock = 0
    lock = performance.now() + (s.u.tap ? 760 : 90)
  }
  if (!available().length) {
    const delay = auto ? Math.min(575, 820 / E.rate(s)) : s.u.tap ? 760 : 650
    lock = performance.now() + delay / speed
    clearTimeout(queued)
    queued = setTimeout(() => {
      if (el.isConnected) newCard()
    }, delay / speed)
  }
  if (speed <= 4) render()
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
  const req = forever && E.needs[k],
    locked = req && !s.f[req]
  const arr = (forever ? E.tree : E.costs)[k],
    cost = arr[level],
    ready = !locked && cost <= (forever ? save.sp : s.rt)
  const desc = locked
    ? 'Requires ' + permanents[req][1]
    : k === 'press'
      ? level
        ? 'Peeling ' + Number(E.rate(s).toFixed(2)) + ' tabs/sec.'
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
    'Express in ' + (b.count < 50 ? 50 - b.count : 50 + E.sizes[i] - b.count),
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
    s.done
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
  special()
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
  html('number', `Box ${String(s.i + 1).padStart(2, 0)} <small>/ 15</small>`)
  let left = E.sizes[s.i] - s.boxes[s.i].count
  html(
    'remaining',
    `<div class="ticks">${repeat(14, (j) => '<b class="' + (j >= (14 * left) / E.sizes[s.i] ? 'off' : '') + '"></b>')}</div>${left} tabs left`,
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
  if (s.top < 14 && s.cash >= E.price(s, s.top + 1) && !(save.order && s.u.order && s.i === s.top))
    hint = btn('boxes', 'New box available! ' + themes[s.top + 1].name + ' →')
  if (nextMark() && s.gems + s.bank >= nextMark() && s.top < 14)
    hint = btn('rebirth', icon('gem', 24) + ' Ready to rebirth')
  if (s.top === 14 && !save.endless)
    hint = s.boxes[14].clears
      ? 'Final box cleared · Pay off your debt!'
      : 'Clear Fortune Falls and pay off your debt'
  html('hint', hint)
  html(
    'tools',
    ['press', 'order', 'split']
      .filter((k) => s.u[k])
      .map((k) =>
        btn(
          'toggle-' + k,
          (save[k] ? line('check', 14) : '○') +
            { press: 'Peeler', order: 'Box runner', split: 'Auto-pay' }[k],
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
function boxes() {
  modal(
    'Your boxes',
    '<p>Unlock once per run. Refills are always free.</p>' +
      themes
        .map((t, i) => {
          const locked = i > s.top + 1,
            p = E.price(s, i),
            buy = i === s.top + 1
          return btn(
            'open-' + i,
            `<span class="tile" style="background:${t.light}">${icon(t.symbols[0], 32)}</span><span class="copy"><span class="title">${i + 1}. ${t.name}</span><span class="desc">${E.sizes[i]} tabs · ${s.boxes[i].clears} cleared</span></span><span class="price ${buy && s.cash >= p ? 'ready' : ''}">${i === s.i ? 'Playing' : locked ? line('lock', 15) : buy ? compact(p) : 'Play'}</span>`,
            'row',
            locked || i === s.i || (buy && s.cash < p),
          )
        })
        .join(''),
  )
  if (s.top > 3) $('content').scrollTop = (s.top - 2) * $('content').querySelector('.row').offsetHeight
}
function odds() {
  const t = themes[s.i],
    b = s.boxes[s.i]
  const current = [
    'Stamps: ' + (b.wins % 5) + '/5',
    'Streak: ' + s.streak,
    '',
    '',
    'Misses: ' + (b.misses % 3) + '/3',
    'Express in ' + (b.count < 50 ? 50 - b.count : 50 + E.sizes[s.i] - b.count) + ' pulls',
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
    `<p>${t.rule} ${current}</p><p class="fine">Match three identical symbols on one strip. Prizes and odds include upgrades, before special rules, streaks and the safety net.</p>` +
      t.symbols
        .map((k, j) =>
          stat(
            icon(k, 31) + k[0].toUpperCase() + k.slice(1),
            (
              (E.rows[s.i][2][j] +
                [25 * s.u.luck + 12 * s.f.charm, 11 * s.u.weight, 6 * s.u.weight, 0, 0][j]) /
              10
            ).toFixed(1) +
              '% · ' +
              money(basePrize(j)),
          ),
        )
        .join('') +
      stat('Gem drop', (E.drop(s) * 100).toFixed(3) + '%') +
      btn('boxes', 'Browse boxes', 'primary'),
  )
}
function payDialog() {
  if (s.paid === E.debt) return goal()
  const max = Math.min(s.cash, E.debt - s.paid),
    next = E.threshold(s.earned + 1) - s.paid
  modal(
    'Pay debt',
    `<p>Every repayment moves you closer to another run token. Keep some cash for your next box.</p>${stat('Cash', money(s.cash))}${stat('Debt left', money(E.debt - s.paid))}${stat(icon('coin', 24) + 'Next token', money(next))}
 ${btn('amount-' + next, 'Pay ' + money(next) + ' for 1 token', 'primary', max < next)}
 <div class="switches">${btn('amount-' + Math.floor(max / 2), 'Pay half', '', max < 2)}${btn('amount-' + max, 'Pay ' + money(max), '', !max)}</div>
 ${max ? '' : '<p>Peel tabs to earn cash first.</p>'}`,
  )
}
function goal() {
  modal(
    'How to win',
    `<p>You owe ${money(E.debt)}. Peel tabs, match three symbols on a strip, and use your cash to open better boxes. Each box refills for free.</p>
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
  save.press = save.split = save.order = true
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
  const [cmd, key] = id.split('-')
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
    case 'open':
      if (E.open(s, +key)) {
        dialog.close()
        makeCard()
        audio.fx('buy')
        toast(themes[s.i].name + ' • ' + themes[s.i].rule)
      }
      break
    case 'guide':
      save.guide = !save.guide
      if (save.guide) guideBuy()
      break
    case 'toggle':
      save[key] = !save[key]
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
        renderPrizes()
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
    case 'amount': {
      const old = s.rt,
        x = E.pay(s, +key)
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
      s.top = s.i = 14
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
    if (save.press && s.u.press && !drag) {
      autoClock += dt * speed * E.rate(s)
      if (autoClock >= 1 && now >= lock) {
        if (speed > 4) {
          while (autoClock >= 1 && !dialog.open) {
            finish(null, peek(), true)
            autoClock--
          }
          render()
        } else if (available().length) {
          autoClock = Math.min(1, autoClock - 1)
          pull(available()[0], true)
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
