const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const fs = require('node:fs')
;(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/chromium' })
  try {
    const page = await browser.newPage({ viewport: { width: 1366, height: 800 } })
    page.setDefaultTimeout(4500)
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.goto(process.env.GAME_URL || 'http://127.0.0.1:3617/dist/')
    const go = (k) =>
      page
        .locator('[data-go="' + k + '"]:visible')
        .first()
        .click()
    const get = (expr) => page.evaluate(expr)
    const shot = (name) => page.screenshot({ path: 'tools/' + name + '.png' })
    assert.equal(await page.locator('.strip').count(), 0)
    assert.deepEqual(await page.locator('.prize small').allTextContents(), [
      '25.5%',
      '13%',
      '5.5%',
      '1.7%',
      '0.3%',
      '54%',
    ])
    assert.match(await page.innerText('.prizes'), /No win/)
    await go('size-100')
    assert.ok(await page.isDisabled('[data-go="open-0"]'))
    await get('s.cash=288;render()')
    await go('open-0')
    assert.equal(await get('s.cash'), 0)
    assert.match(await page.innerText('#remaining'), /100 \/ 100 cards left/)
    await get('restore(fresh())')
    await go('open-0')
    assert.equal(await get('s.cash'), 0)
    await get('save.seed=17')
    const r = await page.locator('.strip').first().boundingBox()
    async function drag(x, up = true) {
      await page.mouse.move(r.x + 20, r.y + 25)
      await page.mouse.down()
      await page.mouse.move(r.x + r.width * x, r.y + 25, { steps: 12 })
      if (up) await page.mouse.up()
    }
    await drag(0.44, false)
    await shot('peel')
    await page.mouse.up()
    assert.equal(await get('save.stats.tabs'), 0)
    await drag(0.97)
    assert.equal(await get('save.stats.tabs'), 1)
    await page.waitForTimeout(300)
    await shot('result')
    await go('sound')
    assert.equal(await get('save.mute'), true)
    await page.locator('.odds').click()
    assert.match(await page.innerText('#content'), /fifth/)
    await go('close')
    await go('settings')
    const file = page.waitForEvent('download')
    await go('export')
    const raw = fs.readFileSync(await (await file).path(), 'utf8')
    await go('reset')
    await go('erase')
    assert.equal(await get('save.stats.tabs'), 0)
    await go('settings')
    await page.setInputFiles('#file', {
      name: 'save.json',
      mimeType: 'application/json',
      buffer: Buffer.from(raw),
    })
    await go('load')
    assert.equal(await get('save.stats.tabs'), 1)
    await page.reload()
    assert.equal(await get('save.stats.tabs'), 1)
    assert.equal(await page.locator('.strip.revealed').count(), 1)
    assert.match(await page.innerText('#remaining'), /25 \/ 25 cards left/)
    await go('boxes')
    assert.match(await page.innerText('#content'), /Finish your current card/)
    assert.ok(await page.isDisabled('#content [data-go="unlock-1"]'))
    await go('close')
    console.log('PASS drag, sound toggle, odds, export, reset, import, reload')
    await page.keyboard.press('Control+Shift+KeyD')
    await go('resources')
    await go('upgrade-press')
    await go('upgrade-tray')
    await go('upgrade-tap')
    await page.locator('.strip:not(.revealed)').first().click()
    assert.equal(await get('save.stats.tabs'), 3)
    assert.match(await page.innerText('#remaining'), /24 \/ 25 cards left/)
    await page.waitForFunction(() => save.stats.tabs === 5)
    await go('toggle-press')
    assert.equal(await page.locator('.strip.revealed').count(), 2)
    assert.equal(
      await page
        .locator('.strip.revealed .cover')
        .first()
        .evaluate((el) => getComputedStyle(el).transitionDuration),
      '0s',
    )
    if (await get('E.card(s).used')) await page.locator('.strip:not(.revealed)').first().click()
    await page.waitForSelector('.strips[data-tabs="3"] .strip:not(.revealed)')
    assert.equal(await page.locator('.strip').count(), 3)
    assert.equal(await get('save.stats.tabs'), 6)
    await page.keyboard.press('Control+Shift+KeyD')
    await go('cash')
    await go('boxes')
    await shot('shop')
    assert.match(await page.innerText('#content [data-go="unlock-1"]'), /2 tabs\/card/)
    await go('unlock-1')
    await go('buy-1-50')
    assert.equal(await get('s.boxes[1].cards'), 50)
    assert.deepEqual(await get('[s.boxes[1].spent, s.boxes[1].unlockPaid]'), [247, 100])
    assert.equal(await page.locator('.strip').count(), 2)
    await page.locator('.strip').first().click()
    await page.waitForSelector('.strips[data-tabs="2"] .strip:not(.revealed)')
    assert.equal(await page.locator('.strip').count(), 2)
    assert.equal(await get('E.remaining(s)'), 49)
    assert.equal(await get('s.i'), 1)
    await go('pay')
    await page.locator('#content .primary').click()
    assert.equal(await get('s.paid'), 10)
    await go('rebirth')
    await go('confirmRebirth')
    await go('restart')
    assert.equal(await get('s.bank'), 12)
    assert.equal(await get('s.paid+s.top+s.rt+s.cash'), 80)
    await go('skill-starter')
    await go('skill-binder')
    assert.equal(await get('save.sp'), 8)
    console.log('PASS debug, manual purchases, multi-tap, automation, boxes, debt, rebirth, skill purchase')
    assert.deepEqual(
      await page.evaluate(() => {
        restore(fresh())
        s.cash = E.debt
        E.pay(s, E.debt)
        const debtOnly = checkWin()
        s.paid = 0
        s.boxes[14].clears = 1
        return [debtOnly, checkWin()]
      }),
      [false, false],
    )
    await get('restore(fresh());s.cash=10000;render()')
    await go('pay')
    const field = page.locator('#paymentAmount')
    for (const value of ['0', '-2', '1.23', '1e3', 'abc', '10,001', '2,00']) {
      await field.fill(value)
      assert.ok(await page.isDisabled('#submitPayment'))
    }
    await go('preset-1000')
    assert.equal(await field.inputValue(), '1000')
    await field.fill('$2,000')
    assert.match(await page.innerText('#estimate'), /8,000/)
    assert.equal(await page.locator('.amountInput span').isVisible(), false)
    await shot('payment')
    await go('amount')
    assert.equal(await get('s.cash'), 8000)
    assert.equal(await get('s.paid'), 2000)
    assert.equal(await get('s.rt'), 44)
    await page.locator('.levelLink').click()
    await go('level')
    assert.equal(await get('s.boxes[0].level'), 2)
    assert.equal(await get('s.rt'), 43)
    await go('close')
    await go('open-0')
    await get(
      's.boxes[0].count=74;s.boxes[0].faces=["old","old","",""];makeCard();s.u.tap=1;s.u.tray=2;render()',
    )
    await page.locator('.strip:not(.revealed)').first().click()
    assert.equal(await get('s.done'), 1)
    assert.equal(await page.locator('.strip').count(), 0)
    await shot('empty')
    await page.reload()
    assert.equal(await get('s.boxes[0].level'), 2)
    assert.equal(await page.locator('.strip').count(), 0)
    const cash = await get('s.cash')
    await go('open-0')
    assert.equal(await get('s.cash'), cash - 80)
    await get('s.u.press=2;s.boxes[0].count=74;s.boxes[0].faces=["old","old","",""];makeCard();autoClock=1')
    await page.waitForSelector('.checkout')
    await page.waitForTimeout(1200)
    assert.equal(await get('s.done'), 2)
    await go('pay')
    await go('preset-' + (await get('s.cash')))
    await go('amount')
    assert.match(await page.innerText('#hint'), /free card/)
    await get('save.press=false;s.u.tray=0;save.seed=1200')
    await go('boxes')
    await page.click('#content [data-go="free"]')
    assert.equal(await get('s.cash'), 0)
    assert.equal(await page.locator('.packSizes:visible').count(), 0)
    assert.equal(await page.locator('.strip').count(), 2)
    await shot('gutter')
    await page.locator('.strip').last().click()
    assert.equal(await get('s.free.count'), 1)
    await page.reload()
    assert.equal(await page.locator('.strip.revealed').count(), 1)
    assert.match(await page.innerText('#card'), /Gutter Luck/)
    await go('boxes')
    await go('offers-0')
    assert.ok(await page.isDisabled('#content [data-go="buy-0-25"]'))
    await go('close')
    await page.locator('.strip:not(.revealed)').click()
    await page.waitForSelector('.gutterReceipt')
    assert.ok(await get('s.cash>=1&&s.cash<=10'))
    assert.equal(await get('s.boxes[0].count'), 75)
    await go('free')
    await get('s.cash=79;s.u.tray=1;s.u.order=1;s.u.split=1;render()')
    await page.locator('.strip').first().click()
    await page.waitForSelector('.gutterReceipt')
    assert.ok(await get('s.cash>=80 && s.free.active'))
    assert.ok(await page.isEnabled('#card [data-go="open-0"]'))
    const beforeBox = await get('s.cash')
    await go('open-0')
    assert.equal(await get('s.cash'), beforeBox - 80)
    assert.equal(await get('E.remaining(s)'), 25)
    assert.equal(await page.locator('.gutter').count(), 0)
    console.log('PASS free single, partial reload, second ticket and purchase of paid stock')
    // The receipt must use the finished box total even after a same-tier purchase.
    await page.evaluate(() => {
      restore(fresh())
      E.open(s, 0)
      s.u.order = 1
      s.cash = 95
      s.boxes[0].count = 74
      s.boxes[0].faces = ['old', 'old', '', '']
      s.boxes[0].gross = 67
      save.seed = 17
      makeCard()
      render()
      pull(available()[0])
    })
    assert.equal(await get('s.cash'), 17)
    assert.equal(await get('s.boxes[0].gross'), 0)
    assert.match(await page.innerText('#toasts'), /Won \$69 .*Bought 25 cards for \$80/)
    const legacy = await page.evaluate(() => {
      const old = fresh()
      old.version = 1
      old.s.cash = 109
      old.s.boxes[0].count = 9
      old.s.boxes.forEach((b, i) => {
        delete b.level
        delete b.spent
        delete b.gross
        if (i) b.count = 0
      })
      const migrated = decode(JSON.stringify(old))
      return [migrated.version, migrated.s.cash, E.remaining(migrated.s), E.remaining(migrated.s, 1)]
    })
    assert.deepEqual(legacy, [7, 109, 7, 0])
    assert.deepEqual(
      await page.evaluate(() => {
        const old = fresh()
        old.version = 2
        old.s.boxes.forEach((b, i) => (b.count = i ? 30 + 6 * i : 11))
        restore(decode(JSON.stringify(old)))
        return [E.remaining(s), available().length, document.querySelectorAll('.strip.revealed').length]
      }),
      [7, 1, 2],
    )
    await page.evaluate(() => {
      const old = fresh()
      old.version = 3
      old.s.i = old.s.top = 1
      old.s.boxes.forEach((b) => {
        delete b.tabs
        b.count = 75
      })
      Object.assign(old.s.boxes[1], { count: 4, faces: ['', '', '', '222'] })
      restore(decode(JSON.stringify(old)))
    })
    assert.equal(await get('E.capacity(s.boxes[1])-s.boxes[1].count'), 71)
    assert.equal(await page.locator('.strip.revealed.win').count(), 1)
    await page.reload()
    assert.equal(await get('E.card(s).tabs'), 3)
    assert.equal(await get('s.boxes[1].faces[0]'), '222')
    assert.equal(
      await get('s.boxes[1].count=75;s.boxes[1].faces.fill("");s.cash=130;E.open(s,1);E.card(s).tabs'),
      2,
    )
    console.log('PASS custom payments, upgrades, depletion, rescue and save migration from versions 1–3')
    const previous = await page.evaluate(() => {
      const v = fresh()
      v.version = 5
      delete v.runner
      v.order = false
      v.s.u.order = 1
      restore(decode(JSON.stringify(v)))
      return [save.order, save.runner]
    })
    assert.deepEqual(previous, [false, { size: 0, smaller: false }])
    const state = () => get('[save.order,save.runner.size,save.runner.smaller]')
    await go('toggle-order')
    await page.click('#tools [data-go="runner"]')
    await go('runner-100')
    await go('runner-smaller')
    assert.deepEqual(await state(), [true, 100, true])
    await go('runner-power')
    assert.equal(await page.getAttribute('[data-go="runner-power"]', 'aria-checked'), 'false')
    await go('close')
    await page.reload()
    assert.deepEqual(await state(), [false, 100, true])
    assert.equal(await page.getAttribute('[data-go="toggle-order"]', 'aria-checked'), 'false')
    const finishBox = () =>
      page.evaluate(() => {
        s.cash = 500
        E.open(s, 0, 25)
        s.boxes[0].count = 72
        s.u.tray = 2
        s.u.press = 1
        s.cash = 345
        save.seed = 17
        makeCard()
        render()
        autoClock = 4
      })
    await finishBox()
    await page.waitForFunction(() => s.done === 3)
    assert.equal(await get('E.remaining(s)'), 0)
    assert.equal(await get('s.top'), 0)
    await page.click('#list [data-go="runner"]')
    await go('runner-power')
    await go('close')
    assert.equal(await get('E.remaining(s)'), 0)
    await finishBox()
    await page.waitForFunction(() => s.done === 6)
    await go('toggle-press')
    assert.deepEqual(
      await get('[s.i,E.remaining(s),s.boxes[s.i].spent,s.boxes[s.i].unlockPaid]'),
      [1, 50, 247, 100],
    )
    await go('toggle-order')
    await get('s.gems=1;s.f.binder=1;s.f.starter=1;rebirth()')
    assert.deepEqual(await state(), [false, 100, true])
    assert.deepEqual(await get('[s.cash,E.remaining(s)]'), [80, 0])
    console.log('PASS runner switch, preferred size, smaller purchase, reload, v5 migration and rebirth')
    await get('restore(fresh());s.i=s.top=2;s.cash=2870;makeCard();render()')
    await go('boxes')
    assert.match(await page.innerText('[data-go="unlock-3"]'), /Unlock\s*\$2,870/)
    await go('unlock-3')
    assert.deepEqual(
      await get('[s.cash,s.i,s.top,E.remaining(s,3),s.boxes[3].unlockPaid]'),
      [0, 2, 2, 0, 2870],
    )
    assert.deepEqual(await page.locator('.purchaseRow .price').allTextContents(), [
      'Buy · $630',
      'Buy · $1,197',
      'Buy · $2,268',
    ])
    assert.equal(await page.locator('.purchaseRow:disabled').count(), 3)
    await page.reload()
    assert.deepEqual(await get('[s.cash,s.i,s.boxes[3].unlockPaid]'), [0, 2, 2870])
    await get('s.cash=2268;render()')
    await go('boxes')
    await go('offers-3')
    await go('buy-3-100')
    assert.deepEqual(await get('[s.cash,s.i,E.remaining(s),s.boxes[3].spent]'), [0, 3, 100, 2268])
    await page.reload()
    assert.deepEqual(await get('[s.cash,s.i,E.remaining(s),s.boxes[3].unlockPaid]'), [0, 3, 100, 2870])
    await get('s.gems=1;rebirth()')
    assert.equal(await get('E.unlockFee(s,3)'), 2870)
    assert.deepEqual(
      await page.evaluate(() => {
        const old = fresh()
        old.version = 6
        old.s.i = old.s.top = 3
        old.s.u.sale = 2
        old.s.boxes.forEach((b) => delete b.unlockPaid)
        Object.assign(old.s.boxes[3], { cards: 100, count: 0, spent: 5138 })
        const migrated = decode(JSON.stringify(old)).s
        return [
          migrated.cash,
          E.remaining(migrated),
          migrated.boxes[3].spent,
          migrated.boxes[3].unlockPaid,
          E.unlockFee(migrated, 3),
        ]
      }),
      [80, 100, 2268, 2870, 0],
    )
    console.log(
      'PASS exact unlock fee, all three prices, deferred purchase after reload, rebirth and v6 receipts',
    )
    const campaigns = await page.evaluate(() => {
      restore(fresh())
      save.seed = 217
      save.mute = true
      save.guide = true
      speed = 600
      const upgrades =
        'starter binder ink speed magnet ink purse speed magnet ink charm charm purse purse'.split(' ')
      function playCycle() {
        const width = s.u.press ? E.batchSize(s) : 1
        save.stats.seconds += s.u.press ? E.cycleTime(s, width) : 1 / 0.55
        for (let j = 0; j < width && !save.victory; j++) {
          finish(null, peek(), true)
          if (!s.u.split && !s.free.active) {
            E.pay(s, s.cash - E.refill(s))
            guideBuy()
          }
        }
      }
      const runs = []
      for (let r = 0; r <= 4 && !save.victory; r++) {
        if (!E.remaining(s)) E.open(s, 0)
        let start = save.stats.seconds
        while (!save.victory && s.done < 60000) {
          playCycle()
          if (!E.remaining(s) && !save.victory) {
            while (s.cash < E.refill(s, 0, 25)) {
              E.takeFree(s)
              save.stats.seconds++
              while (E.remaining(s)) playCycle()
            }
            if (!E.restock(s)) for (let i = s.top; i >= 0; i--) if (E.open(s, i)) break
          }
          if (nextMark() && s.bank + s.gems >= nextMark()) break
        }
        runs.push({ box: s.top + 1, gems: s.gems, seconds: save.stats.seconds - start, tabs: s.done })
        if (!save.victory) {
          rebirth()
          while (upgrades.length) {
            const k = upgrades[0]
            if (E.tree[k][s.f[k]] > save.sp) break
            command('skill-' + upgrades.shift())
          }
        }
      }
      return runs
    })
    console.table(campaigns)
    assert.equal(await get('save.victory.runs'), 4)
    assert.ok((await get('s.boxes[14].clears')) > 0)
    await shot('victory')
    await page.reload()
    assert.equal(await get('dialog.open'), true)
    await go('endless')
    assert.equal(await get('save.endless'), true)
    await shot('final')
    for (let width of [320, 375, 390, 414, 768, 960, 1100, 1366]) {
      await page.setViewportSize({ width, height: 820 })
      let info = await page.evaluate(() => {
        const bad = []
        for (let i = 0; i < 15; i++) {
          s.i = i
          makeCard()
          render()
          for (let name of ['body', 'header .wrap', '.prizes', '.banner', '.balances', '.payment']) {
            const el = document.querySelector(name)
            if (el.scrollWidth > el.clientWidth + 2) bad.push([i, name, el.clientWidth, el.scrollWidth])
          }
        }
        return bad
      })
      assert.deepEqual(info, [], 'Overflow at ' + width + ': ' + JSON.stringify(info.slice(0, 3)))
    }
    const mobile = await browser.newPage({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
    })
    mobile.on('pageerror', (e) => errors.push(e.message))
    await mobile.goto(page.url())
    await mobile.locator('[data-go="open-0"]').tap()
    const client = await mobile.context().newCDPSession(mobile)
    const rect = await mobile.locator('.strip').first().boundingBox()
    for (let step = 0; step <= 10; step++) {
      await client.send('Input.dispatchTouchEvent', {
        type: step === 0 ? 'touchStart' : step === 10 ? 'touchEnd' : 'touchMove',
        touchPoints:
          step === 10
            ? []
            : [{ x: Math.floor(rect.x + 12 + (step * rect.width) / 10), y: Math.floor(rect.y + 21) }],
      })
    }
    assert.equal(await mobile.evaluate(() => save.stats.tabs), 1)
    console.log('PASS mobile touch, 120 box/viewport combinations, both win gates')
    assert.deepEqual(errors, [])
    console.log('PASS complete campaign, victory persistence, endless')
  } finally {
    await browser.close()
  }
})()
