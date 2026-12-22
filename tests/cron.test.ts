import { describe, expect, it } from 'vitest'
import { formatCron, nextRuns, parseCron } from '../src/cron'

describe('Quartz fields', () => {
  it('keeps the optional year separate from the weekday rule', () => {
    const fields = parseCron(' 0\t30  8 ? jan,MAR fri#3  ')
    expect(fields).toEqual({
      second: '0',
      min: '30',
      hour: '8',
      day: '?',
      month: '1,3',
      week: '6#3',
      year: '',
    })
    expect(formatCron(fields)).toBe('0 30 8 ? 1,3 6#3')
    expect(formatCron({ ...fields, year: '2025/2' })).toBe('0 30 8 ? 1,3 6#3 2025/2')
  })

  it.each([
    ['* * 2 * * *', '* * 2 * * ?'],
    ['0 0 8 1 * *', '0 0 8 1 * ?'],
    ['0 0 8 * * MON-FRI', '0 0 8 ? * 2-6'],
    ['0 0 8 ? * *', '0 0 8 ? * *'],
    ['0 0 8 ? AUG-DEC FRIL', '0 0 8 ? 8-12 6L'],
    ['0 0 8 LW * ? *', '0 0 8 LW * ? *'],
  ])('normalizes %s', (expression, expected) => {
    expect(formatCron(parseCron(expression))).toBe(expected)
  })

  it.each([
    ['* * * * *', '6 或 7'],
    ['* * * * * ? * *', '6 或 7'],
    ['? * * * * ?', '秒'],
    ['*/0 * * * * ?', '步长'],
    ['0 *-2 * * * ?', '分钟'],
    ['0 1-20/0 * * * ?', '步长'],
    ['0 0,,1 * * * ?', '分钟'],
    ['0 0 24 * * ?', '小时'],
    ['0 0 0 0 * ?', '日'],
    ['0 0 0 32W * ?', '工作日'],
    ['0 0 0 * 0 ?', '月'],
    ['0 0 0 * 12-2 ?', '结束值'],
    ['0 0 0 ? * 0', '星期'],
    ['0 0 0 ? * 8L', '星期'],
    ['0 0 0 ? * 6#6', '星期'],
    ['0 0 0 ? * ?', '日和星期'],
    ['0 0 0 1 * 2', '日和星期'],
    ['0 0 0 * * ? 1969', '年'],
    ['0 0 0 * * ? 2200', '年'],
    ['0 0 0 * * ? 2025/0', '步长'],
  ])('rejects %s', (expression, reason) => {
    expect(() => parseCron(expression)).toThrow(reason)
    expect(() => nextRuns(expression)).toThrow(reason)
  })

  it('can explain invalid inputs in English', () => {
    expect(() => parseCron('0 0 24 * * ?', 'en')).toThrow('Hours')
    expect(() => nextRuns('*/0 * * * * ?', undefined, 5, 'en')).toThrow('step')
  })
})

describe('local execution times', () => {
  it('returns the next five seconds and never mutates or includes the starting instant', () => {
    const from = new Date(2025, 11, 31, 23, 59, 58)
    const time = from.getTime()
    const runs = nextRuns('* * * * * ?', from)
    expect(from.getTime()).toBe(time)
    expect(runs.map((run) => run.getTime() - time)).toEqual([1000, 2000, 3000, 4000, 5000])
  })

  it('sorts, deduplicates and restarts stepped ranges at the next hour', () => {
    const runs = nextRuns('0 45,0-59/15,0 9,10 * * ?', new Date(2025, 0, 1, 9, 29, 59, 900))
    expect(runs).toEqual([
      new Date(2025, 0, 1, 9, 30),
      new Date(2025, 0, 1, 9, 45),
      new Date(2025, 0, 1, 10, 0),
      new Date(2025, 0, 1, 10, 15),
      new Date(2025, 0, 1, 10, 30),
    ])
  })

  // Run with TZ=America/New_York to cover both skipped and repeated local hours.
  it.each(['2025-03-09', '2025-11-02'])('stays in chronological order across %s', (date) => {
    const from = new Date(date + 'T01:30:00')
    const runs = nextRuns('0 */30 * * * ?', from, 4)
    expect(runs.map((time) => (time.getTime() - from.getTime()) / 60_000)).toEqual([30, 60, 90, 120])
  })

  it.each([
    ['0 0 9 ? * 1', '2025-01-01', '2025-01-05'],
    ['0 0 9 ? * 7,1', '2025-01-01', '2025-01-04'],
    ['0 0 9 ? * L', '2025-01-01', '2025-01-04'],
    ['0 0 9 ? * 2-6', '2025-01-03', '2025-01-06'],
    ['0 0 9 ? * 6L', '2025-01-01', '2025-01-31'],
    ['0 0 9 ? * 6#3', '2025-01-01', '2025-01-17'],
    ['0 0 9 ? * 2#5', '2025-01-01', '2025-03-31'],
    ['0 0 9 L * ?', '2024-02-01', '2024-02-29'],
    ['0 0 9 LW * ?', '2025-08-01', '2025-08-29'],
    ['0 0 9 1W * ?', '2025-02-01', '2025-02-03'],
    ['0 0 9 15W * ?', '2025-02-01', '2025-02-14'],
    ['0 0 9 15W * ?', '2025-06-01', '2025-06-16'],
    ['0 0 9 31W * ?', '2025-08-01', '2025-08-29'],
    ['0 0 9 31W * ?', '2025-02-01', '2025-03-31'],
    ['0 0 9 29 FEB ?', '2099-01-01', '2104-02-29'],
    ['0 0 9 1 JAN ? 2023/2', '2025-01-01', '2027-01-01'],
    ['0 0 9 1 */3 ?', '2025-01-01', '2025-04-01'],
  ])('%s after %s runs on %s', (expression, start, expected) => {
    const from = new Date(start + 'T09:00:00')
    expect(nextRuns(expression, from, 1)).toEqual([new Date(expected + 'T09:00:00')])
  })

  it('never rolls an impossible date into the next month or goes past the supported years', () => {
    const from = new Date(2025, 0, 1)
    expect(nextRuns('* * * 31 2 ?', from)).toEqual([])
    expect(nextRuns('* * * * * ? 2024', from)).toEqual([])
    expect(nextRuns('59 59 23 31 12 ? 2199', from)).toEqual([new Date(2199, 11, 31, 23, 59, 59)])
  })

  it('validates the starting date and bounds result allocation', () => {
    const cron = '* * * * * ?'
    expect(() => nextRuns(cron, new Date(NaN))).toThrow('起始时间')
    for (const count of [Infinity, -1, 1.5, 1001]) {
      expect(() => nextRuns(cron, undefined, count)).toThrow('次数')
    }
    expect(nextRuns(cron, undefined, 0)).toEqual([])
  })
})
