const { firefox } = require('playwright')
const assert = require('node:assert/strict')
;(async () => {
  const browser = await firefox.launch()
  try {
    for (let name of ['index.html', 'dist/index.html']) {
      const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
      page.on('pageerror', (e) => {
        throw e
      })
      await page.context().setOffline(true)
      await page.goto('file://' + process.cwd() + '/' + name)
      await page.click('[data-go="open-0"]')
      await page.waitForSelector('.strip')
      await page.screenshot({ path: 'tools/firefox.png' })
      const r = await page.locator('.strip').first().boundingBox()
      await page.mouse.move(r.x + 10, r.y + 25)
      await page.mouse.down()
      await page.mouse.move(r.x + r.width * 0.89, r.y + 25, { steps: 15 })
      await page.mouse.up()
      assert.equal(await page.evaluate(() => save.stats.tabs), 1)
      await page.reload()
      assert.equal(await page.evaluate(() => save.stats.tabs), 1)
      assert.equal(await page.locator('.strip.revealed').count(), 1)
      console.log('Offline launch, drag and reload succeeded for ' + name)
      await page.close()
    }
  } finally {
    await browser.close()
  }
})()
