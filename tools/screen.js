const { chromium } = require('playwright')
;(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/chromium', args: ['--no-sandbox'] })
  try {
    const page = await browser.newPage()
    page.on('pageerror', (e) => console.error(e))
    page.on('console', (m) => console.log(m.text()))
    await page.goto(process.env.GAME_URL || 'http://127.0.0.1:3617/index.html')
    for (let [width, height] of [
      [1440, 900],
      [1280, 720],
      [390, 844],
      [1024, 768],
    ]) {
      await page.setViewportSize({ width, height })
      await page.screenshot({ path: 'tools/' + width + '.png' })
    }
  } finally {
    await browser.close()
  }
})()
