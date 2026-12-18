import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
try{
const page=await browser.newPage({viewport:{width:1440,height:900}})
const errors=[];page.on('pageerror',e=>errors.push(e.message))
await page.goto(new URL('../T4-Studio.html',import.meta.url).href)
await page.locator('nav button').nth(4).click()
await page.locator('.switch button').nth(2).click()
assert.equal(await page.locator('.fx-fuse').count(),28)
for(const slot of [...Array.from({length:22},(_,i)=>i+1),39,42,43,52,78,92]){
 await page.locator('[data-fuse="'+slot+'"]').click()
 assert.equal(await page.locator('.fx-fuse[aria-pressed=true]').count(),1)
 assert.equal(await page.locator('.fx-graph').getAttribute('data-selected-fuse'),String(slot))
 assert((await page.locator('.fx-target').innerText()).length>10)
}
await page.locator('[data-fuse="1"]').click()
assert(await page.locator('.fx-wires').innerText().then(v=>v.includes('L1/56b')&&!v.includes('L2/56b')))
await page.screenshot({path:'captures/fuse-map.png'})
await page.locator('[data-fuse="20"]').click()
assert(await page.locator('.fx-wires').innerText().then(v=>v.includes('F/2')))
await page.locator('[data-fuse="18"]').click()
assert.equal(await page.locator('.fx-empty').count(),1)
await page.locator('[data-fuse="21"]').click()
assert(await page.locator('.fx-wires').innerText().then(v=>v.includes('R T8/7')&&!v.includes('U1/2')))
await page.locator('.fx-meta .fx-link').first().click()
await page.locator('.fx-3d-note').waitFor()
assert((await page.locator('.fx-3d-note').innerText()).includes('S21'))
await page.waitForTimeout(1500)
await page.screenshot({path:'captures/fuse-3d.png'})
await page.locator('.switch button').nth(1).click()
assert.equal(await page.locator('.fx-page').count(),0)
assert.equal(await page.locator('.fx-3d-note').count(),0)
await page.locator('.switch button').nth(2).click()
assert.equal(await page.locator('.fx-graph').getAttribute('data-selected-fuse'),'1')
assert.deepEqual(errors,[])
console.log('28 fuse selections, 1/20/21 conductor paths, absent evidence, 3D, 2D clear, no page errors PASS')
}finally{await browser.close()}

