import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { preview } from 'vite'
const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
let browser
try {
  browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome', headless: true })
  const page = await browser.newPage({
    locale: 'zh-CN',
    permissions: ['clipboard-read', 'clipboard-write'],
  })
  const url = server.resolvedUrls.local[0]
  page.setDefaultTimeout(5000)
  const errors = []
  page.on('pageerror', (err) => errors.push(err.message))
  page.on('console', (msg) => {
    if (msg.type() === 'error' || msg.type() === 'warning') console.log(msg.text())
  })
  const button = (name) => page.getByRole('button', { name, exact: typeof name === 'string' })
  const switchTo = async (lang) => {
    const { hash } = new URL(page.url())
    await button(lang === 'en' ? 'Switch to English' : '切换到简体中文').click()
    await page.locator(`html[lang="${lang}"] button.locale-switch`).waitFor()
    const current = new URL(page.url())
    assert.equal(current.hash, hash)
    assert.equal(current.searchParams.get('lang'), lang)
  }
  const checkWidth = async (name, width, height = 920) => {
    await page.setViewportSize({ width, height })
    await page.evaluate(
      () =>
        new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
    )
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
    assert.ok(overflow < 2, name + ' scroll overflow ' + overflow)
  }
  const checkDoc = async (key, lang, width) => {
    // Wait for the requested article, not the heading from the previous async import.
    const file = new URL(`../docs/${lang === 'en' ? 'en/' : ''}${key}.md`, import.meta.url)
    const title = (await readFile(file, 'utf8')).match(/^# (.+)$/m)[1].trim()
    await page.locator('.article').getByRole('heading', { name: title, level: 1, exact: true }).waitFor()
    if (lang === 'en') {
      const text = await page.locator('.docs').innerText()
      assert.doesNotMatch(text.replaceAll('简体中文', ''), /\p{Script=Han}/u)
    }
    await checkWidth(lang + ' ' + key, width)
  }
  const copyInstall = async (name) => {
    await button(name).first().click()
    await button(name === '复制代码' ? '已复制' : /Copied/i).waitFor()
    assert.match(await page.evaluate(() => navigator.clipboard.readText()), /npm install vcrontab@1/)
  }
  await page.goto(url)
  await page.waitForSelector('ol li')
  await checkWidth('desktop', 1440)
  await checkWidth('tablet', 1024)
  await checkWidth('mobile', 390, 820)
  await checkWidth('small', 320, 780)
  assert.ok(await page.locator('.art').isHidden())
  await button('切换深色模式').click()
  await checkWidth('dark', 1280)
  await button('切换浅色模式').click()
  await button('复制表达式').click()
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), '0 */15 * * * ?')
  await button('编辑').click()
  await page.getByRole('textbox').fill('0 0 24 * * ?')
  await page.getByRole('alert').filter({ hasText: '小时' }).waitFor()
  await switchTo('en')
  assert.equal(await page.getByRole('textbox', { name: 'Cron expression' }).inputValue(), '0 0 24 * * ?')
  await page.getByRole('alert').filter({ hasText: 'Hours' }).waitFor()
  assert.ok(await button('Apply').isDisabled())
  await switchTo('zh-CN')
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
  const total = await page.locator('.collection code').count()
  await button('每月').click()
  const monthly = await page.locator('.collection code').allTextContents()
  assert.ok(monthly.length > 0 && monthly.length < total)
  await switchTo('en')
  assert.equal(await button('Monthly').getAttribute('aria-pressed'), 'true')
  assert.deepEqual(await page.locator('.collection code').allTextContents(), monthly)
  assert.doesNotMatch(await page.locator('.examples').innerText(), /\p{Script=Han}/u)
  await checkWidth('English examples', 320)
  await switchTo('zh-CN')
  await button(/^每月第二个周五/).click()
  assert.equal(await page.locator('.code code').textContent(), '0 30 17 ? * 6#2')
  await page.getByText('使用文档', { exact: true }).click()
  await checkDoc('guide', 'zh-CN', 1360)
  await copyInstall('复制代码')
  for (const k of ['api', 'migration', 'syntax']) {
    await page.locator('.sidebar a[href="#/docs/' + k + '"]').click()
    await checkDoc(k, 'zh-CN', 390)
  }
  await switchTo('en')
  await checkDoc('syntax', 'en', 320)
  for (const k of ['api', 'migration', 'guide']) {
    await page.locator('.sidebar a[href="#/docs/' + k + '"]').click()
    await checkDoc(k, 'en', 320)
  }
  await copyInstall('Copy code')

  // A clean URL should use the saved choice, but an explicit language takes precedence.
  await page.goto(url)
  await page.locator('html[lang="en"] ol li').first().waitFor()
  assert.deepEqual(await page.locator('header nav a').allInnerTexts(), ['Builder', 'Examples', 'Docs'])
  await checkWidth('English builder', 320)
  assert.ok(await page.locator('.art').isHidden())
  await page.goto(url + '?lang=zh-CN#/examples')
  await page.locator('html[lang="zh-CN"] .collection').waitFor()
  await button('每月').waitFor()
  assert.deepEqual(errors, [])
  console.log('Site navigation, languages, copy, field edits, dates, themes, responsive checks passed')
} finally {
  await browser?.close()
  await server.close()
}
