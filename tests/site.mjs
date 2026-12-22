import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { preview } from 'vite'
const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
let browser
try {
  browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome', headless: true })
  const page = await browser.newPage({ permissions: ['clipboard-read', 'clipboard-write'] })
  const url = server.resolvedUrls.local[0]
  page.setDefaultTimeout(5000)
  const errors = []
  page.on('pageerror', (err) => errors.push(err.message))
  page.on('console', (msg) => {
    if (msg.type() === 'error' || msg.type() === 'warning') console.log(msg.text())
  })
  const button = (name) => page.getByRole('button', { name, exact: typeof name === 'string' })
  const checkWidth = async (name, width, height = 920) => {
    await page.setViewportSize({ width, height })
    await page.evaluate(
      () =>
        new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
    )
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
    assert.ok(overflow < 2, name + ' scroll overflow ' + overflow)
  }
  await page.goto(url)
  await page.waitForSelector('ol li')
  await checkWidth('desktop', 1440)
  await checkWidth('tablet', 1024)
  await checkWidth('mobile', 390, 820)
  await checkWidth('small', 320, 780)
  await button('切换深色模式').click()
  await checkWidth('dark', 1280)
  await button('切换浅色模式').click()
  await button('复制表达式').click()
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), '0 */15 * * * ?')
  await button('编辑').click()
  await page.getByRole('textbox').fill('0 0 24 * * ?')
  await page.getByRole('alert').waitFor()
  await page.getByRole('textbox').fill('0 0 9 L * ?')
  await button('应用').click()
  assert.equal(await page.locator('.code code').textContent(), '0 0 9 L * ?')
  await button(/^星期/).click()
  await page.getByText('指定第几个', { exact: true }).click()
  assert.equal(await page.locator('.code code').textContent(), '0 0 9 ? * 2#1')
  await button('重置').click()
  assert.equal(await page.locator('.code code').textContent(), '* * * * * ?')
  await page.getByText('示例库', { exact: true }).click()
  await checkWidth('examples', 1152)
  await button('每月').click()
  await button(/^每月第二个周五/).click()
  assert.equal(await page.locator('.code code').textContent(), '0 30 17 ? * 6#2')
  await page.getByText('使用文档', { exact: true }).click()
  await page.locator('.article h1').waitFor()
  await checkWidth('guide', 1360)
  await button('复制代码').first().click()
  assert.match(await page.evaluate(() => navigator.clipboard.readText()), /npm install vcrontab@1/)
  for (const k of ['api', 'migration', 'syntax']) {
    await page.locator('.sidebar a[href="#/docs/' + k + '"]').click()
    await page.locator('.article h1').waitFor()
    await checkWidth(k, 390)
  }
  assert.deepEqual(errors, [])
  console.log('Site navigation, copy, field edits, dates, themes, responsive checks passed')
} finally {
  await browser?.close()
  await server.close()
}
