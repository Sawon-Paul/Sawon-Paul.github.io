// Checks the finished build in Chrome: layout, errors, accessibility, motion, copy button.
import { chromium } from 'playwright-core'
import { preview } from 'vite'
import { readFileSync, mkdirSync } from 'node:fs'
const out = process.argv[2] ?? 'tests/out'; mkdirSync(out, { recursive: true })
const server = await preview({ preview: { port: 4188 } }), url = server.resolvedUrls.local[0]
const browser = await chromium.launch({ channel: 'chrome' })
const axe = readFileSync('node_modules/axe-core/axe.min.js', 'utf8')
let bad = 0; const ok = (n, c, d = '') => { if (!c) bad++; console.log(c ? 'ok  ' : 'FAIL', n, d) }
const run = async (name, opts) => {
  const ctx = await browser.newContext(opts), page = await ctx.newPage(), errs = []
  page.on('pageerror', (e) => errs.push(e.message)); page.on('console', (m) => m.type() === 'error' && errs.push(m.text()))
  await page.goto(url, { waitUntil: 'load' }); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(1800)
  await page.screenshot({ path: `${out}/${name}-hero.png` })
  const frame = () => page.evaluate(() => document.querySelector('canvas').toDataURL().length + document.querySelector('canvas').toDataURL().slice(-9000))
  const a = await frame(); await page.waitForTimeout(400); const moved = a !== (await frame())
  ok(`${name} hero ${opts.reducedMotion ? 'is still' : 'animates'}`, moved === !opts.reducedMotion)
  const h = await page.evaluate(() => document.body.scrollHeight)
  for (let y = 0; y < h; y += 500) { await page.evaluate((v) => scrollTo({ top: v, behavior: 'instant' }), y); await page.waitForTimeout(130) }
  await page.waitForTimeout(900)
  ok(`${name} no sideways scroll`, await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  ok(`${name} images load`, await page.evaluate(() => [...document.images].every((i) => i.naturalWidth)))
  await page.evaluate(axe)
  const v = await page.evaluate(async () => (await axe.run()).violations.map((x) => `${x.id}: ${x.nodes[0].target}`))
  ok(`${name} accessibility`, !v.length, v.join('; '))
  await page.screenshot({ path: `${out}/${name}-full.png`, fullPage: true })
  const nav = page.getByRole('navigation', { name: 'Main' })
  for (const s of ['About', 'Work', 'Skills', 'Research', 'Contact']) {
    await nav.getByRole('link', { name: s }).click()
    ok(`${name} menu marks ${s}`, await page.waitForFunction((t) => document.querySelector('nav [aria-current]')?.textContent === t && document.querySelector(`#${t.toLowerCase()}`).getBoundingClientRect().top < innerHeight / 2, s, { timeout: 6000 }).then(() => true, () => false))
  }
  for (const [area, n] of [['Web', 5], ['AI and vision', 4], ['Windows', 2], ['All', 11]]) {
    await page.getByRole('button', { name: area, exact: true }).click(); await page.waitForTimeout(100)
    ok(`${name} filter ${area}`, (await page.locator('.more li').count()) === n)
  }
  await page.getByRole('button', { name: 'Copy address' }).click(); await page.waitForTimeout(200)
  ok(`${name} copy button responds`, /copied|blocked/.test(await page.getByRole('status').innerText()))
  ok(`${name} no errors`, !errs.length, errs.join('; ')); await ctx.close()
}
await Promise.all([
  run('desktop', { viewport: { width: 1440, height: 900 }, permissions: ['clipboard-write'] }),
  run('phone', { viewport: { width: 375, height: 780 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }),
  run('calm', { viewport: { width: 1024, height: 768 }, reducedMotion: 'reduce' }),
])
await browser.close(); await server.close(); process.exit(bad ? 1 : 0)
