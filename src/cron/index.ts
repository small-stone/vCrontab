import { compile, invalid, type CronLocale } from './parse'

export {
  fieldLimits,
  formatCron,
  parseCron,
  type CronFields,
  type CronLocale,
  type Field,
} from './parse'

function* matchingDates(rule: ReturnType<typeof compile>, from: Date) {
  const firstYear = from.getFullYear()
  const firstMonth = from.getMonth() + 1
  for (const year of rule.years) {
    if (year < firstYear) continue
    for (const month of rule.months) {
      if (year === firstYear && month < firstMonth) continue
      const last = new Date(Date.UTC(year, month, 0)).getUTCDate()
      for (const day of rule.days(year, month, last)) {
        if (year === firstYear && month === firstMonth && day < from.getDate()) continue
        yield {
          start: new Date(year, month - 1, day).getTime(),
          end: new Date(year, month - 1, day + 1).getTime(),
        }
      }
    }
  }
}

/** Return up to count local execution times strictly after from, through 2199. */
export function nextRuns(
  expression: string,
  from = new Date(),
  count = 5,
  locale: CronLocale = 'zh-CN',
): Date[] {
  const after = from.getTime()
  if (!Number.isFinite(after)) invalid(locale, '请提供有效的起始时间', 'Provide a valid start date.')
  if (!Number.isInteger(count) || count < 0 || count > 1000) {
    invalid(locale, '预览次数应为 0–1000 之间的整数', 'Choose an integer count between 0 and 1000.')
  }
  const rule = compile(expression, locale)
  const runs: Date[] = []
  if (!count) return runs

  const firstMinute = after - from.getSeconds() * 1000 - from.getMilliseconds()
  for (const { start, end } of matchingDates(rule, from)) {
    // Only scan actual minutes on matching dates. A local day may skip or repeat an hour.
    for (let time = Math.max(start, firstMinute); time < end; time += 60_000) {
      const minute = new Date(time)
      if (!rule.hours.has(minute.getHours()) || !rule.minutes.has(minute.getMinutes())) continue
      for (const second of rule.seconds) {
        const candidate = time + second * 1000
        if (candidate <= after) continue
        runs.push(new Date(candidate))
        if (runs.length === count) return runs
      }
    }
  }
  return runs
}
