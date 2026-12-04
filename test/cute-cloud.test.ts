// @vitest-environment happy-dom
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { ylfCuteCloudShapes } from '../packages/vue/components/cute-cloud'
import YlfCuteCloud from '../packages/vue/components/YlfCuteCloud.vue'
import * as root from '../packages/vue/src/types'

enableAutoUnmount(afterEach)

describe('ylfCuteCloud', () => {
  it('stays decorative and out of the accessibility tree', () => {
    const svg = mount(YlfCuteCloud).get('svg')
    expect(svg.attributes('aria-hidden')).toBe('true')
    expect(svg.attributes('focusable')).toBe('false')
    expect(svg.attributes('viewBox')).toBe('0 0 120 72')
    expect(svg.find('title').exists()).toBe(false)
  })

  it('supports every silhouette and exposes shape constants at root', () => {
    const viewBoxes = ylfCuteCloudShapes.map((shape) => {
      const wrapper = mount(YlfCuteCloud, {
        props: { shape },
      })
      expect(wrapper.attributes('data-shape')).toBe(shape)
      return wrapper.get('svg').attributes('viewBox')
    })
    expect(new Set(viewBoxes).size).toBe(ylfCuteCloudShapes.length)
    expect(root.ylfCuteCloudShapes).toBe(ylfCuteCloudShapes)
  })

  it('keeps clipPath ids unique per instance', () => {
    const wrapper = mount({
      components: { YlfCuteCloud },
      template: '<div><YlfCuteCloud /><YlfCuteCloud shape="long" /></div>',
    })
    const ids = wrapper.findAll('clipPath[id]').map(node => node.attributes('id'))
    expect(new Set(ids).size).toBe(ids.length)
    for (const svg of wrapper.findAll('svg')) {
      const clip = svg.get('clipPath').attributes('id')
      expect(svg.get('g').attributes('clip-path')).toBe(`url(#${clip})`)
    }
  })

  it('supports face, mood, animated flag, and CSP-safe look transform', async () => {
    const wrapper = mount(YlfCuteCloud)
    expect(wrapper.find('.ylf-cute-cloud__face').exists()).toBe(false)

    await wrapper.setProps({
      face: true,
      mood: 'happy',
      animated: false,
      look: { x: 4, y: -3 },
    })
    expect(wrapper.classes()).toContain('ylf-cute-cloud--happy')
    expect(wrapper.classes()).toContain('ylf-cute-cloud--still')
    const eyes = wrapper.get('.ylf-cute-cloud__eyes')
    expect(eyes.attributes('transform')).toBe('translate(2.20 -1.40)')
    expect(eyes.attributes('style')).toBeUndefined()

    const source = await readFile(resolve(import.meta.dirname, '../packages/vue/components/YlfCuteCloud.vue'), 'utf8')
    expect(source).toMatch(/prefers-reduced-motion: reduce[\s\S]*\.ylf-cute-cloud__eye \{\s*animation: none;/)
  })
})
