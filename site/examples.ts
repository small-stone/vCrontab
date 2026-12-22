import type { CronLocale } from '../src'
import type { messages } from './i18n'

export type Group = keyof typeof messages.en.groups

type Example = {
  name: Record<CronLocale, string>
  value: string
  group: Exclude<Group, 'all'>
}

export const examples: Example[] = [
  { name: { 'zh-CN': '每 15 分钟', en: 'Every 15 min' }, value: '0 */15 * * * ?', group: 'interval' },
  { name: { 'zh-CN': '每小时整点', en: 'Hourly' }, value: '0 0 * * * ?', group: 'interval' },
  { name: { 'zh-CN': '每天 09:00', en: 'Daily at 09:00' }, value: '0 0 9 * * ?', group: 'daily' },
  {
    name: { 'zh-CN': '周一至周五 09:00', en: 'Weekdays at 09:00' },
    value: '0 0 9 ? * 2-6',
    group: 'weekly',
  },
  {
    name: { 'zh-CN': '每月 1 日零点', en: 'First day of each month at midnight' },
    value: '0 0 0 1 * ?',
    group: 'monthly',
  },
  { name: { 'zh-CN': '每 10 秒', en: 'Every 10 seconds' }, value: '*/10 * * * * ?', group: 'interval' },
  {
    name: { 'zh-CN': '每天 08:00 和 18:00', en: 'Daily at 08:00 and 18:00' },
    value: '0 0 8,18 * * ?',
    group: 'daily',
  },
  {
    name: { 'zh-CN': '每天 09 至 17 点的每个整点', en: 'Hourly from 09:00 to 17:00' },
    value: '0 0 9-17 * * ?',
    group: 'daily',
  },
  {
    name: { 'zh-CN': '周六、周日 10:30', en: 'Weekends at 10:30' },
    value: '0 30 10 ? * 1,7',
    group: 'weekly',
  },
  { name: { 'zh-CN': '每周一 08:30', en: 'Mondays at 08:30' }, value: '0 30 8 ? * 2', group: 'weekly' },
  {
    name: { 'zh-CN': '每月最后一天 23:00', en: 'Last day of each month at 23:00' },
    value: '0 0 23 L * ?',
    group: 'monthly',
  },
  {
    name: { 'zh-CN': '每月最后一个工作日 18:00', en: 'Last weekday of each month at 18:00' },
    value: '0 0 18 LW * ?',
    group: 'monthly',
  },
  {
    name: { 'zh-CN': '每月第二个周五 17:30', en: 'Second Friday of each month at 17:30' },
    value: '0 30 17 ? * 6#2',
    group: 'monthly',
  },
  {
    name: { 'zh-CN': '每月最后一个周一 09:00', en: 'Last Monday of each month at 09:00' },
    value: '0 0 9 ? * 2L',
    group: 'monthly',
  },
  {
    name: { 'zh-CN': '每年 1 月 1 日零点', en: 'January 1 at midnight' },
    value: '0 0 0 1 1 ?',
    group: 'yearly',
  },
  {
    name: { 'zh-CN': '每年 12 月 31 日 23:59', en: 'December 31 at 23:59' },
    value: '0 59 23 31 12 ?',
    group: 'yearly',
  },
]
