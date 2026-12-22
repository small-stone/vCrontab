export const fieldLimits = {
  second: { min: 0, max: 59, label: '秒' },
  min: { min: 0, max: 59, label: '分钟' },
  hour: { min: 0, max: 23, label: '小时' },
  day: { min: 1, max: 31, label: '日' },
  month: { min: 1, max: 12, label: '月' },
  week: { min: 1, max: 7, label: '星期' },
  year: { min: 1970, max: 2199, label: '年' },
} as const

export type Field = keyof typeof fieldLimits
export type CronFields = Record<Field, string>
export type CronLocale = 'zh-CN' | 'en'

const months = 'JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC'.split(' ')
const weekdays = 'SUN MON TUE WED THU FRI SAT'.split(' ')
const english = {
  second: 'Seconds',
  min: 'Minutes',
  hour: 'Hours',
  day: 'Day of month',
  month: 'Month',
  week: 'Day of week',
  year: 'Year',
}

export function invalid(locale: CronLocale, zh: string, en: string): never {
  throw new Error(locale === 'en' ? en : zh)
}

function numericNames(value: string, names: string[]) {
  return value.replace(/(^|[,-])([A-Z]{3})(?=$|[,-/#]|L$)/g, (text, separator, name) => {
    const index = names.indexOf(name)
    return index === -1 ? text : separator + (index + 1)
  })
}

function readFields(expression: string, locale: CronLocale): CronFields {
  const tokens = expression.trim().toUpperCase().split(/\s+/)
  if (tokens.length !== 6 && tokens.length !== 7) {
    invalid(
      locale,
      '请输入 6 或 7 个字段，依次为秒、分、时、日、月、星期和可选年份',
      'Enter 6 or 7 fields in order (seconds, minutes, hours, day, month, weekday, optional year).',
    )
  }

  const [second, min, hour, day, month, week, year = ''] = tokens
  const fields = {
    second,
    min,
    hour,
    day,
    month: numericNames(month, months),
    week: numericNames(week, weekdays),
    year,
  }
  // Earlier versions sometimes wrote * instead of ? for the unused day field.
  if (day !== '?' && week !== '?') {
    if (week === '*') fields.week = '?'
    else if (day === '*') fields.day = '?'
  }
  if ((fields.day === '?') === (fields.week === '?')) {
    invalid(
      locale,
      '日和星期必须有且仅有一项使用 ?',
      'Use ? for either day of month or day of week, never both.',
    )
  }
  return fields
}

function expand(field: Field, value: string, locale: CronLocale) {
  const { min, max, label } = fieldLimits[field]
  const maxStep = field === 'year' ? max - min + 1 : max
  const values = new Set<number>()
  for (const term of value.split(',')) {
    const match = /^(\*|\d+)(?:-(\d+))?(?:\/(\d+))?$/.exec(term)
    if (!match || (match[1] === '*' && match[2]) || (term === '*' && term !== value)) {
      invalid(
        locale,
        `${label}字段格式错误，请检查「${value}」`,
        `${english[field]} has an invalid value “${value}”.`,
      )
    }
    const [, base, end, interval] = match
    const start = base === '*' ? min : Number(base)
    const stop = end ? Number(end) : base === '*' || interval ? max : start
    const step = Number(interval ?? 1)
    if (start < min || start > max || stop < min || stop > max) {
      invalid(
        locale,
        `${label}取值范围为 ${min}–${max}`,
        `${english[field]} must be between ${min} and ${max}.`,
      )
    }
    if (stop < start) {
      invalid(
        locale,
        `${label}范围的结束值不能小于起始值`,
        `${english[field]} must use an ascending range.`,
      )
    }
    if (step < 1 || step > maxStep) {
      invalid(
        locale,
        `${label}步长应为 1–${maxStep} 之间的整数`,
        `${english[field]} requires a step from 1 to ${maxStep}.`,
      )
    }
    for (let i = start; i <= stop; i += step) values.add(i)
  }
  return [...values].sort((a, b) => a - b)
}

// Calendar calculations are independent of the local time zone and its DST transitions.
type DayRule = (year: number, month: number, last: number) => number[]

function dayRule({ day, week }: CronFields, locale: CronLocale): DayRule {
  if (day === 'L') return (_, __, last) => [last]
  if (day.endsWith('W')) {
    if (!/^(?:L|[1-9]|[12]\d|3[01])W$/.test(day)) {
      invalid(
        locale,
        '最近工作日请填写 1W 至 31W，月末工作日请填写 LW',
        'Use 1W through 31W for the nearest weekday or LW for the last weekday.',
      )
    }
    return (year, month, last) => {
      const target = day === 'LW' ? last : Number(day.slice(0, -1))
      if (target > last) return []
      const weekday = new Date(Date.UTC(year, month - 1, target)).getUTCDay()
      if (weekday === 6) return [target === 1 ? 3 : target - 1]
      if (weekday === 0) return [target === last ? target - 2 : target + 1]
      return [target]
    }
  }
  if (day !== '?') {
    const days = expand('day', day, locale)
    return (_, __, last) => days.filter((n) => n <= last)
  }

  const special = /^([1-7])(?:L|#([1-5]))$/.exec(week)
  if (!special && week.includes('#')) {
    invalid(
      locale,
      '请按「星期编号#次数」填写，星期为 1–7，次数为 1–5',
      'Use weekday#occurrence with a weekday from 1 to 7 and an occurrence from 1 to 5.',
    )
  }
  const allowed = special ? [Number(special[1])] : expand('week', week === 'L' ? '7' : week, locale)
  return (year, month, last) => {
    const first = new Date(Date.UTC(year, month - 1, 1)).getUTCDay()
    const days = []
    for (let n = 1; n <= last; n++) {
      const weekday = ((first + n - 1) % 7) + 1
      if (allowed.includes(weekday)) days.push(n)
    }
    if (!special) return days
    if (!special[2]) return days.slice(-1)
    const nth = Number(special[2])
    return days.slice(nth - 1, nth)
  }
}

export function compile(expression: string, locale: CronLocale) {
  const fields = readFields(expression, locale)
  return {
    fields,
    seconds: expand('second', fields.second, locale),
    minutes: new Set(expand('min', fields.min, locale)),
    hours: new Set(expand('hour', fields.hour, locale)),
    days: dayRule(fields, locale),
    months: expand('month', fields.month, locale),
    years: expand('year', fields.year || '*', locale),
  }
}

/** Validate a six- or seven-field expression and return editable numeric fields. */
export function parseCron(expression: string, locale: CronLocale = 'zh-CN'): CronFields {
  return compile(expression, locale).fields
}

/** Join fields in Quartz order. Call parseCron separately to validate edited values. */
export function formatCron({ second, min, hour, day, month, week, year }: CronFields): string {
  return [second, min, hour, day, month, week, year].join(' ').trim()
}
