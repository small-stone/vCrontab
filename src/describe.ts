import { fieldLimits, type CronFields, type CronLocale } from './cron'
import { english, weekdays } from './editor'

const calendarOrder = ['year', 'month', 'day', 'week', 'hour', 'min', 'second'] as const
const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const monthNames =
  'January February March April May June July August September October November December'.split(' ')
const ordinals = ['first', 'second', 'third', 'fourth', 'fifth']
const numeric = (value: string) => /^\d+$/.test(value)
const pad = (value: string) => String(Number(value)).padStart(2, '0')

function ordinal(value: string) {
  const n = Number(value)
  const suffix = n >= 11 && n <= 13 ? 'th' : (['th', 'st', 'nd', 'rd'][n % 10] ?? 'th')
  return n + suffix
}

function list(values: string[], en: boolean) {
  if (!en) return values.join('、')
  return new Intl.ListFormat('en').format(values)
}

function weekly(value: string, en: boolean) {
  const name = (n: string) => (en ? dayNames : weekdays['zh-CN'])[Number(n) - 1]
  if (value === 'L') value = '7'
  if (value.endsWith('L')) {
    const weekday = name(value[0])
    return en ? `on the last ${weekday} of each month` : `每月最后一个${weekday}`
  }
  if (value.includes('#')) {
    const [d, n] = value.split('#')
    const i = Number(n) - 1
    return en ? `on the ${ordinals[i]} ${name(d)} of each month` : `每月第${'一二三四五'[i]}个${name(d)}`
  }
  if (/^\d+-\d+$/.test(value)) {
    const [first, last] = value.split('-').map(name)
    return en ? `${first} to ${last}` : `每${first}至${last}`
  }
  const days = value.split(',')
  if (days.every(numeric)) {
    return en
      ? `on ${list(
          days.map((d) => name(d) + 's'),
          en,
        )}`
      : `每${list(days.map(name), en)}`
  }
}

// Empty means any day. Undefined delegates a compound rule to the labelled fallback.
function calendar({ year, month, day, week }: CronFields, en: boolean) {
  const yearly = !year || year === '*'
  if (numeric(month) && numeric(day) && (yearly || numeric(year))) {
    const date = `${monthNames[Number(month) - 1]} ${Number(day)}`
    if (en) return yearly ? `on ${date}` : `on ${date}, ${year}`
    return `${yearly ? '每年' : year + ' 年'} ${Number(month)} 月 ${Number(day)} 日`
  }
  if (!yearly || month !== '*') return
  if (day === '*' || week === '*') return ''
  if (day === '?') return weekly(week, en)
  if (day === 'L') return en ? 'on the last day of each month' : '每月最后一天'
  if (day === 'LW') return en ? 'on the last weekday of each month' : '每月最后一个工作日'
  if (day.endsWith('W')) {
    const n = day.slice(0, -1)
    return en ? `on the weekday nearest the ${ordinal(n)} of each month` : `每月最接近 ${n} 日的工作日`
  }
  const dates = day.split(',')
  if (dates.every(numeric)) {
    return en ? `on the ${list(dates.map(ordinal), en)} of each month` : `每月 ${list(dates, en)} 日`
  }
}

// An interval resets when its field rolls over. Only describe it as uniform when it divides the cycle.
function interval(value: string, cycle: number, unit: string, zh: string, en: boolean) {
  const step = value === '*' ? 1 : Number(/^(?:\*|0+)\/(\d+)$/.exec(value)?.[1])
  if (!step || cycle % step !== 0) return
  if (step === 1) return en ? `every ${unit}` : `每${zh}执行一次`
  return en ? `every ${step} ${unit}s` : `每 ${step} ${zh}执行一次`
}

function frequency({ second, min, hour }: CronFields, en: boolean) {
  if (hour === '*' && min === '*') {
    if (numeric(second) && Number(second)) {
      return en ? `at second ${second} of every minute` : `每分钟 ${second} 秒时执行`
    }
    if (Number(second) !== 0) return interval(second, 60, 'second', '秒', en)
  }
  if (Number(second) !== 0) return
  if (Number(min) === 0) return interval(hour, 24, 'hour', '小时', en)
  if (hour !== '*') return
  const regular = interval(min, 60, 'minute', '分钟', en)
  if (regular) return regular
  const stepped = /^(\*|\d+)\/(\d+)$/.exec(min)
  const values = min.split(',')
  if (stepped && Number(stepped[2]) > 0) {
    const start = stepped[1] === '*' ? 0 : Number(stepped[1])
    values.length = 0
    for (let n = start; n < 60; n += Number(stepped[2])) values.push(String(n))
  }
  if (values.length <= 5 && values.every(numeric)) {
    if (!en) return `每小时 ${values.map((value) => pad(value) + ' 分').join('、')}执行`
    return `at minute${values.length > 1 ? 's' : ''} ${list(values, en)} of every hour`
  }
}

export function describe(fields: CronFields, locale: CronLocale): string {
  const en = locale === 'en'
  const date = calendar(fields, en)
  const { second, min, hour } = fields
  if (date !== undefined) {
    const hours = hour.split(',')
    if (numeric(second) && numeric(min) && hours.length <= 4 && hours.every(numeric)) {
      const seconds = Number(second) ? ':' + pad(second) : ''
      const times = list(
        hours.map((h) => `${pad(h)}:${pad(min)}${seconds}`),
        en,
      )
      return en ? `Runs ${date || 'daily'} at ${times}` : `${date || '每天'} ${times} 执行`
    }
    const repeat = frequency(fields, en)
    if (repeat) return en ? `Runs ${repeat} ${date}`.trim() : date ? `${date}，${repeat}` : repeat
  }
  return calendarOrder
    .filter((key) => fields[key] && fields[key] !== '?')
    .map((key) => `${en ? english[key] : fieldLimits[key].label} ${fields[key]}`)
    .join(' · ')
}
