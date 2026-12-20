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
    await go('odds')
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
    console.log('PASS drag, sound toggle, odds, export, reset, import, reload')
    await page.keyboard.press('Control+Shift+KeyD')
    await go('resources')
    await go('upgrade-press')
    await go('upgrade-tray')
    await go('upgrade-tap')
    await page.locator('.strip').first().click()
    assert.equal(await get('save.stats.tabs'), 3)
    await page.waitForTimeout(1850)
    assert.ok((await get('save.stats.tabs')) > 3)
    await page.keyboard.press('Control+Shift+KeyD')
    await go('cash')
    await go('boxes')
    await go('open-1')
    assert.equal(await get('s.i'), 1)
    await go('pay')
    await page.locator('#content .primary').click()
    assert.equal(await get('s.paid'), 10)
    await go('rebirth')
    await go('confirmRebirth')
    await go('restart')
    assert.equal(await get('s.bank'), 12)
    assert.equal(await get('s.paid+s.top+s.rt+s.cash'), 0)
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
    const campaigns = await page.evaluate(() => {
      restore(fresh())
      save.seed = 217
      save.mute = true
      save.guide = true
      speed = 600
      const upgrades =
        'starter binder ink speed magnet ink purse speed magnet ink charm charm purse purse'.split(' ')
      const runs = []
      for (let r = 0; r <= 4 && !save.victory; r++) {
        let start = save.stats.seconds
        while (!save.victory && s.done < 60000) {
          save.stats.seconds += 1 / Math.max(0.55, E.rate(s))
          finish(null, peek(), true)
          if (!s.u.split) {
            E.pay(s, s.cash)
            guideBuy()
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
