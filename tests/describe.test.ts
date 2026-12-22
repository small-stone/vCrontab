import { describe as suite, expect, it } from 'vitest'
import { parseCron } from '../src/cron'
import { describe } from '../src/describe'

suite('schedule summaries', () => {
  it.each([
    ['* * * * * ?', '每秒执行一次', 'Runs every second'],
    ['0/10 * * * * ?', '每 10 秒执行一次', 'Runs every 10 seconds'],
    ['0 * * * * ?', '每分钟执行一次', 'Runs every minute'],
    ['0 */15 * * * ?', '每 15 分钟执行一次', 'Runs every 15 minutes'],
    ['0 0 */4 * * ?', '每 4 小时执行一次', 'Runs every 4 hours'],
    ['5 30 9 * * ?', '每天 09:30:05 执行', 'Runs daily at 09:30:05'],
    ['0 0 8,18 * * ?', '每天 08:00、18:00 执行', 'Runs daily at 08:00 and 18:00'],
    ['0 0 9 ? * 2-6', '每周一至周五 09:00 执行', 'Runs Monday to Friday at 09:00'],
    ['0 0 9 ? * 1,7', '每周日、周六 09:00 执行', 'Runs on Sundays and Saturdays at 09:00'],
    ['0 0 9 ? * L', '每周六 09:00 执行', 'Runs on Saturdays at 09:00'],
    ['0 0 9 ? * MON#2', '每月第二个周一 09:00 执行', 'Runs on the second Monday of each month at 09:00'],
    ['0 0 9 ? * 6L', '每月最后一个周五 09:00 执行', 'Runs on the last Friday of each month at 09:00'],
    ['0 0 9 L * ?', '每月最后一天 09:00 执行', 'Runs on the last day of each month at 09:00'],
    ['0 0 9 LW * ?', '每月最后一个工作日 09:00 执行', 'Runs on the last weekday of each month at 09:00'],
    [
      '0 0 9 11W * ?',
      '每月最接近 11 日的工作日 09:00 执行',
      'Runs on the weekday nearest the 11th of each month at 09:00',
    ],
    ['0 0 9 1,22 * ?', '每月 1、22 日 09:00 执行', 'Runs on the 1st and 22nd of each month at 09:00'],
    ['0 0 0 1 JAN ?', '每年 1 月 1 日 00:00 执行', 'Runs on January 1 at 00:00'],
    ['0 0 0 1 JAN ? 2031', '2031 年 1 月 1 日 00:00 执行', 'Runs on January 1, 2031 at 00:00'],
  ])('describes %s in both languages', (value, zh, en) => {
    const fields = parseCron(value)
    expect(describe(fields, 'zh-CN')).toBe(zh)
    expect(describe(fields, 'en')).toBe(en)
  })

  it('distinguishes a minute step that resets at the next hour from a fixed interval', () => {
    const fields = parseCron('0 */40 * * * ?')
    expect(describe(fields, 'zh-CN')).toBe('每小时 00 分、40 分执行')
    expect(describe(fields, 'en')).toBe('Runs at minutes 0 and 40 of every hour')
  })

  it('keeps all restrictions visible for compound schedules', () => {
    const fields = parseCron('0 15,45 9-17/2 ? JAN,MAR MON-FRI 2024/2')
    expect(describe(fields, 'zh-CN')).toBe(
      '年 2024/2 · 月 1,3 · 星期 2-6 · 小时 9-17/2 · 分钟 15,45 · 秒 0',
    )
    expect(describe(fields, 'en')).toBe(
      'Year 2024/2 · Month 1,3 · Weekday 2-6 · Hour 9-17/2 · Minute 15,45 · Second 0',
    )
  })
})
