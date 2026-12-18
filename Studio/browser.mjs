import { chromium } from 'playwright'
export const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--enable-unsafe-swiftshader', '--disable-dev-shm-usage'],
})
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
if (process.env.RESTRICTED === '1') {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() { throw new DOMException('Storage denied', 'SecurityError') },
    })
    const original = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function(type, ...args) {
      return type.startsWith('webgl') ? null : original.call(this, type, ...args)
    }
  })
}
page.on('pageerror', (e) => console.log('ERROR', e))
page.on('console', (e) => {
  if (['error', 'warning'].includes(e.type())) console.log(e.text().slice(0, 430))
})
await page.goto(process.env.URL || new URL('../T4-Studio.html', import.meta.url).href, {
  waitUntil: 'domcontentloaded',
})
export const snap = async (n, ms = 900) => {
  await page.waitForTimeout(ms)
  await page.screenshot({
    path: (process.env.CAPTURES || 'captures') + '/' + n + '.png',
    timeout: 18000,
  })
}
try {
  await page.waitForSelector('.pin', { state: 'attached', timeout: 11000 })
} catch {
  console.log((await page.locator('body').innerText()).slice(0, 550))
}
const p = page
import assert from 'node:assert/strict'
p.setDefaultTimeout(5500)
let errors = []
p.on('pageerror', (e) => errors.push(e.message))
const el = (s) => p.locator(s).first(),
  click = async (s) => el(s).click(),
  mode = async (n) => click('nav button:nth-child(' + n + ')'),
  value = async (s) => el(s).innerText()
const choose = async (s, x, i = 0) => p.locator(s).nth(i).selectOption(x)
try {
  await snap('overview')
  if(process.env.RESTRICTED === '1'){
    await el('.fallback').waitFor()
    const coverage = await el('.host canvas').evaluate((canvas) => {
      const pixels = canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data
      let filled = 0
      for(let i=3;i<pixels.length;i+=4) if(pixels[i]>0) filled++
      return filled/(canvas.width*canvas.height)
    })
    assert(coverage>0.19, 'Incomplete CPU rendering')
    console.log('CPU view coverage',coverage)
  }
  await click('.toggle')
  await snap('hood')
  await mode(2)
  await snap('xray')
  await mode(1)
  await p.mouse.click(655, 517)
  await el('.card').waitFor()
  console.log('Picked on canvas', await value('.card h2'))
  await click('.back')
  await el('.find input').fill('701941017')
  await click('.partrow .row')
  assert.match(await value('.card code'), /701 941 017/)
  await click('.quick .config-btn')
  await snap('oem')
  await click('.restore')
  await click('.vehicle')
  for (let i = 0; i < 4; i++) await choose('.field select', i === 3 ? '0' : '1', i)
  await click('.action')
  assert.equal(await value('.panelhead small'), '59')
  await snap('van')
  await click('.vehicle')
  for (let i = 0; i < 4; i++) await choose('.field select', i === 3 ? '1' : '0', i)
  await click('.action')
  await p.locator('.toggle').nth(3).click()
  await snap('slide')
  await mode(1)
  await click('.cam button')
  await click('.menu button:nth-child(9)')
  await snap('cabin')
  await mode(3)
  await el('.levels input').press('End')
  await snap('layers')
  await mode(4)
  await el('.levels input').press('End')
  await snap('expanded')
  await mode(5)
  await choose('.ec-controls select', 'radio')
  await el('.we-panel').waitFor()
  assert.equal(await p.locator('.we-panel .we-count b').first().innerText(), '7')
  await p.locator('.we-panel > details').filter({has:p.locator('.we-fuses')}).locator('summary').click()
  assert.equal(await p.locator('.we-fuses > div').count(), 22)
  await p.locator('.we-panel > details').filter({has:p.locator('.we-fuses')}).locator('summary').click()
  await snap('electric', 1400)
  await click('.switch button:nth-child(2)')
  await snap('radio2D')
  await choose('.ec-controls select', 'ground', 1)
  await click('.ec-modes button:nth-child(2)')
  await click('.ec-modes button:last-child')
  assert.notEqual(await value('.ec-meter strong'), '0.00 V')
  await snap('meter')
  await click('.ec-modes button:nth-child(3)')
  assert.match(await value('.ec-meter strong'), /Ω/)
  await choose('.ec-controls select', 'open', 1)
  await choose('.ec-probe select', '0', 0)
  await choose('.ec-probe select', '1', 1)
  assert.equal(await value('.ec-meter strong'), 'OL')
  await click('.ec-modes button:nth-child(1)')
  await choose('.ec-controls select', 'alternator')
  await choose('.ec-controls select', 'failed', 1)
  assert.equal(await p.locator('.ec-flow').count(), 0)
  await click('.switch button')
  await snap('failed')
  await mode(6)
  await el('.mc-gears button:nth-child(3)').click()
  await snap('mechanical')
  await mode(7)
  await el('.dg-search input').fill('стартер')
  await click('.dg-results button')
  await click('.t4diag input[type=checkbox]')
  await snap('trouble')
  await click('.dg-demo')
  assert.equal(await el('.ec-controls select').inputValue(), 'starter')
  assert.equal(await p.locator('.ec-controls select').nth(1).inputValue(), 'open')
  await mode(1)
  await click('.lang')
  assert.equal(await value('.tree b'), 'Components')
  await click('header .ib')
  await choose('.field select', '1')
  await click('.action')
  await snap('english', 1300)
  await click('.lang')
  await p.setViewportSize({ width: 1280, height: 720 })
  await snap('laptop')
  await p.setViewportSize({ width: 390, height: 844 })
  await p.reload()
  await p.waitForSelector('.pin', { state: 'attached' })
  await snap('phone', 1100)
  console.log('PASSED full UI and offline. Errors', errors)
  assert.equal(errors.length, 0)
} finally {
  await browser.close()
}
