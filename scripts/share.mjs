// Makes public/share.png, the picture shown when someone shares the site's link.
// Run `npm run share` after changing the top of the page. Needs Google Chrome.
import { chromium } from 'playwright-core'
import { createServer } from 'vite'
const server = await createServer({ server: { port: 4189 }, logLevel: 'error' }); await server.listen()
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce' })
  await page.goto(server.resolvedUrls.local[0])
  await page.addStyleTag({ content: '.top,.cta,.progress{display:none!important}.hero{padding:0!important;height:630px;min-height:0!important}.hero .wrap{width:1080px!important}.hero h1{font-size:144px!important}.tagline{font-size:35px!important}.hero .lead{font-size:24px}' })
  await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(1200); await page.screenshot({ path: 'public/share.png' })
} finally { await browser.close(); await server.close() }
