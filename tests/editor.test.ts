// @vitest-environment jsdom
import { afterEach, describe, expect, it, onTestFinished, vi } from 'vitest'
import { createApp, h, nextTick, shallowRef } from 'vue'
import VCrontab from '../src'

type Props = InstanceType<typeof VCrontab>['$props']

function mount(initial: Props = {}) {
  const root = document.createElement('div')
  document.body.append(root)
  const props = shallowRef(initial)
  const updates: string[] = []
  const events: string[] = []
  const app = createApp(() =>
    h(VCrontab, {
      ...props.value,
      'onUpdate:modelValue': (value: string) => {
        updates.push(value)
        if ('modelValue' in props.value) props.value = { ...props.value, modelValue: value }
      },
      onFill: (value: string) => events.push('fill ' + value),
      onHide: () => events.push('hide'),
    }),
  )
  app.mount(root)
  onTestFinished(() => {
    app.unmount()
    root.remove()
  })

  function control(label: string | RegExp) {
    const element = [...root.querySelectorAll<HTMLElement>('button, label')].find((node) => {
      const text = node.textContent?.trim() ?? ''
      return typeof label === 'string' ? text === label : label.test(text)
    })
    if (!element) throw new Error('Missing control ' + label)
    return element
  }

  const input = (label: string) =>
    root.querySelector<HTMLInputElement | HTMLSelectElement>(`[aria-label="${label}"]`)!
  return {
    root,
    updates,
    events,
    input,
    control,
    expression: () => root.querySelector('code')?.textContent,
    fields: () =>
      [...root.querySelectorAll('[role="group"] button')].map((button) =>
        button.textContent?.replace(/\s/g, ''),
      ),
    async setProps(values: Props) {
      props.value = { ...props.value, ...values }
      await nextTick()
    },
    async click(label: string | RegExp) {
      control(label).click()
      await nextTick()
    },
    async change(label: string, value: string) {
      const element = input(label)
      element.value = value
      element.dispatchEvent(new Event('input', { bubbles: true }))
      element.dispatchEvent(new Event('change', { bubbles: true }))
      await nextTick()
    },
  }
}

afterEach(() => {
  vi.useRealTimers()
})

describe('VCrontab', () => {
  it('loads the next five runs, refreshes on prop changes and switches languages', async () => {
    vi.useFakeTimers().setSystemTime(new Date(2025, 0, 1, 8))
    const editor = mount({ expression: '0 30 8 * * ?' })
    await nextTick()
    expect(editor.root.querySelectorAll('ol li')).toHaveLength(5)
    expect(editor.root.querySelector('li')?.textContent).toContain('08:30:00')
    await vi.advanceTimersByTimeAsync(30 * 60_000 + 100)
    expect(editor.root.querySelector('li')?.textContent).toContain('2025-01-02')
    await editor.setProps({ expression: '0 0 9 ? * SUN', locale: 'en' })
    expect(editor.expression()).toBe('0 0 9 ? * 1')
    expect(editor.root.textContent).toContain('Next runs')
    expect(editor.root.querySelector('li')?.textContent).toMatch(/2025-01-05.*Sun.*09:00:00/)
    await editor.setProps({ showPreview: false, showActions: false })
    expect(editor.root.querySelector('ol')).toBeNull()
    expect(editor.root.textContent).not.toMatch(/Next runs|Confirm|Cancel/)
    expect(editor.updates).toEqual([])
  })

  it('hides month, seconds and year while retaining their values', async () => {
    const editor = mount({ expression: '20 15 12 1 7 ? 2030' })
    await editor.click(/^月/)
    await editor.setProps({ hideComponent: ['second', 'month', 'year'] })
    expect(editor.fields()).toEqual(['分钟15', '小时12', '日1', '星期?'])
    await editor.click('每分钟')
    expect(editor.expression()).toBe('20 * 12 1 7 ? 2030')
  })

  it('ignores unknown field names without hiding any valid field', () => {
    const editor = mount({ hideComponent: ['unknown'] as unknown as Props['hideComponent'] })
    expect(editor.fields()).toEqual(['秒*', '分钟*', '小时*', '日*', '月*', '星期?', '年–'])
  })

  it('resets a legacy expression in one click and leaves other instances untouched', async () => {
    const editor = mount({ modelValue: '* * 2 * * *', expression: '0 0 8 * * ?' })
    const other = mount({ modelValue: '0 0 9 * * ?' })
    expect(editor.expression()).toBe('* * 2 * * ?')
    await editor.click('重置')
    expect(editor.expression()).toBe('* * * * * ?')
    expect(editor.updates).toEqual(['* * * * * ?'])
    expect(other.expression()).toBe('0 0 9 * * ?')
    expect(other.updates).toEqual([])
  })

  it('keeps the year interval separate from its start and only switches the alternate day field', async () => {
    const editor = mount({ modelValue: '0 30 9 L 4 ? 2023/2' })
    await editor.click(/^星期/)
    await editor.click('指定第几个')
    await editor.change('星期', '1')
    await editor.change('次数', '3')
    expect(editor.expression()).toBe('0 30 9 ? 4 1#3 2023/2')
    await editor.click(/^年/)
    expect(editor.input('间隔起点').value).toBe('2023')
    expect(editor.input('间隔步长').value).toBe('2')
    await editor.change('间隔步长', '5')
    expect(editor.updates.at(-1)).toBe('0 30 9 ? 4 1#3 2023/5')
    await editor.click('每年')
    expect(editor.expression()).toBe('0 30 9 ? 4 1#3 *')
    await editor.click(/^日/)
    await editor.click('每月最后一天')
    expect(editor.expression()).toBe('0 30 9 L 4 ? *')
  })

  it('offers exactly 24 hours and bounds manual input', async () => {
    const editor = mount({ modelValue: '0 0 9 * * ?' })
    await editor.click(/^小时/)
    const hours = [...editor.root.querySelectorAll('fieldset button[aria-pressed]')]
    expect(hours.map((button) => Number(button.textContent))).toEqual(
      Array.from({ length: 24 }, (_, i) => i),
    )
    await editor.click('23')
    expect(editor.expression()).toBe('0 0 9,23 * * ?')
    await editor.click('指定范围')
    await editor.change('范围终点', '59')
    expect(editor.expression()).toBe('0 0 0-23 * * ?')
  })

  it('does not commit invalid drafts and applies a corrected expression to v-model', async () => {
    const editor = mount({ modelValue: '0 30 8 * * ?', locale: 'en' })
    await editor.click('Edit')
    await editor.change('Cron expression', '0 30 24 * * ?')
    expect(editor.root.querySelector('[role="alert"]')?.textContent).toContain('Hours')
    expect(editor.control('Apply').matches(':disabled')).toBe(true)
    expect(editor.control('Confirm').matches(':disabled')).toBe(true)
    expect(editor.root.querySelector('ol')).toBeNull()
    await editor.change('Cron expression', '0 30 8 ? * MON-FRI')
    expect(editor.updates).toEqual([])
    await editor.click('Apply')
    expect(editor.updates).toEqual(['0 30 8 ? * 2-6'])
    expect(editor.expression()).toBe('0 30 8 ? * 2-6')
    expect(editor.root.querySelector('[role="alert"]')).toBeNull()
    expect(editor.events).toEqual([])
  })

  it('restores expression on cancel and confirms a pending draft before hiding', async () => {
    const editor = mount({ expression: '0 0 8 * * ?' })
    await editor.click('重置')
    await editor.click('取消')
    expect(editor.expression()).toBe('0 0 8 * * ?')
    expect(editor.events).toEqual(['hide'])
    await editor.click('编辑')
    await editor.change('Cron 表达式', '0 0 8 L * ?')
    await editor.click('确定')
    expect(editor.events).toEqual(['hide', 'fill 0 0 8 L * ?', 'hide'])
  })

  it('discards unsaved edits when the parent clears an explicit default expression', async () => {
    const editor = mount({ expression: '* * * * * ?' })
    await editor.click('指定时间')
    expect(editor.expression()).toBe('* 0 * * * ?')
    await editor.setProps({ expression: '' })
    expect(editor.expression()).toBe('* * * * * ?')
  })
})
