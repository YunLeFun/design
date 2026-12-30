// @vitest-environment happy-dom
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import YlfAvatar from '../packages/vue/components/YlfAvatar.vue'
import YlfProgress from '../packages/vue/components/YlfProgress.vue'
import YlfSeparator from '../packages/vue/components/YlfSeparator.vue'
import { ylfAvatarSky } from '../packages/vue/src'

enableAutoUnmount(afterEach)
afterEach(() => vi.unstubAllGlobals())

describe('display controls', () => {
  it.each([
    {
      value: 40,
      max: 80,
      expected: '40',
      expectedMax: '80',
      transform: 'translateX(-50%)',
    },
    {
      value: 120,
      max: 100,
      expected: '100',
      expectedMax: '100',
      transform: 'translateX(-0%)',
    },
    {
      value: -20,
      max: 100,
      expected: '0',
      expectedMax: '100',
      transform: 'translateX(-100%)',
    },
    {
      value: 40,
      max: 0,
      expected: '40',
      expectedMax: '100',
      transform: 'translateX(-60%)',
    },
    {
      value: 40,
      max: Number.POSITIVE_INFINITY,
      expected: '40',
      expectedMax: '100',
      transform: 'translateX(-60%)',
    },
  ])('keeps progress visuals and ARIA consistent for $value / $max', ({ value, max, expected, expectedMax, transform }) => {
    const wrapper = mount(YlfProgress, {
      props: { value, max },
      attrs: { 'aria-label': '上传进度' },
    })
    const progress = wrapper.get('[role="progressbar"]')
    expect(progress.attributes('aria-label')).toBe('上传进度')
    expect(progress.attributes('aria-valuenow')).toBe(expected)
    expect(progress.attributes('aria-valuemax')).toBe(expectedMax)
    expect(wrapper.get('.ylf-progress__indicator').attributes('style')).toContain(transform)
  })

  it.each([null, Number.NaN, Number.POSITIVE_INFINITY])('exposes unknown progress without an invalid numeric value (%s)', async (value) => {
    const wrapper = mount(YlfProgress, {
      props: { value },
      attrs: { 'aria-label': '正在上传' },
    })
    const progress = wrapper.get('[role="progressbar"]')
    expect(progress.attributes('aria-valuenow')).toBeUndefined()
    expect(progress.attributes('data-state')).toBe('indeterminate')
    expect(wrapper.get('.ylf-progress__indicator').attributes('style') ?? '').not.toMatch(/NaN|Infinity/)
    await wrapper.setProps({ value: 100 })
    expect(progress.attributes('data-state')).toBe('complete')
  })

  it('preserves the website palette for existing account IDs', () => {
    expect(ylfAvatarSky()).toBe(0)
    expect(ylfAvatarSky('  ')).toBe(0)
    expect(ylfAvatarSky('  user-1  ')).toBe(2)
    expect(ylfAvatarSky('user-2')).toBe(3)
  })

  it('shows Xiaoyun immediately without deriving initials or exposing the owner ID', async () => {
    const wrapper = mount(YlfAvatar, {
      props: {
        alt: '云游君',
        sky: ylfAvatarSky('user-1'),
      },
    })
    const cloud = () => wrapper.get('[data-slot="avatar-fallback"]')
    expect(cloud().attributes('data-sky')).toBe('2')
    expect(cloud().attributes('aria-label')).toBe('云游君')
    expect(cloud().text()).toBe('')
    expect(wrapper.html()).not.toContain('user-1')
    expect(wrapper.find('img').exists()).toBe(false)
    await wrapper.setProps({ alt: '', sky: undefined, size: 'xs' })
    expect(cloud().attributes('data-sky')).toBe('0')
    expect(cloud().attributes('role')).toBeUndefined()
  })

  it('restores the same cloud after an image failure and replaces it on recovery', async () => {
    const pending: HTMLImageElement[] = []
    vi.stubGlobal('Image', class extends window.Image {
      constructor() {
        super()
        pending.push(this)
      }
    })
    const wrapper = mount(YlfAvatar, {
      attachTo: document.body,
      props: { src: '/first.png', alt: '云游君', sky: 2 },
    })
    async function complete(event: 'load' | 'error') {
      await flushPromises()
      pending.at(-1)!.dispatchEvent(new Event(event))
      await flushPromises()
    }

    await complete('load')
    expect(wrapper.get('img').isVisible()).toBe(true)
    expect(wrapper.find('[data-sky]').exists()).toBe(false)
    await wrapper.setProps({ src: '/missing.png' })
    await complete('error')
    expect(wrapper.get('[data-sky]').attributes('data-sky')).toBe('2')
    expect(wrapper.get('img').isVisible()).toBe(false)
    await wrapper.setProps({ src: '/updated.png' })
    await complete('load')
    expect(wrapper.find('[data-sky]').exists()).toBe(false)
    expect(wrapper.get('img').attributes('src')).toBe('/updated.png')
    expect(wrapper.get('img').attributes('referrerpolicy')).toBe('no-referrer')
    await wrapper.setProps({ src: undefined })
    expect(wrapper.get('[data-sky]').attributes('data-sky')).toBe('2')
  })

  it('names avatar fallbacks with the full alternative text', () => {
    const wrapper = mount(YlfAvatar, {
      props: { alt: '云乐坊用户', fallback: '云' },
    })
    expect(wrapper.get('[role="img"]').attributes('aria-label')).toBe('云乐坊用户')
    expect(wrapper.get('[role="img"]').text()).toBe('云')
    expect(wrapper.find('[data-sky]').exists()).toBe(false)
  })

  it('distinguishes decorative separators from meaningful sections', async () => {
    const wrapper = mount(YlfSeparator)
    expect(wrapper.attributes('role')).toBe('none')
    await wrapper.setProps({ decorative: false, orientation: 'vertical' })
    expect(wrapper.attributes('role')).toBe('separator')
    expect(wrapper.attributes('aria-orientation')).toBe('vertical')
  })
})
