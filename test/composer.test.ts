// @vitest-environment happy-dom
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import YlfComposer from '../packages/vue/components/YlfComposer.vue'

enableAutoUnmount(afterEach)
afterEach(() => vi.unstubAllGlobals())

describe('composer', () => {
  it('edits the full draft, leaves IME and modified Enter alone and submits only on plain Enter', async () => {
    const wrapper = mount(YlfComposer, {
      attachTo: document.body,
      props: {
        label: 'Message',
        placeholder: 'Write a message',
        inputAttrs: { name: 'message' },
      },
    })
    const input = wrapper.get('textarea')
    expect(input.attributes('aria-label')).toBe('Message')
    expect(input.attributes('name')).toBe('message')
    expect(wrapper.get('[aria-hidden="true"]').text()).toBe('Write a message')
    expect(wrapper.get('button').element.disabled).toBe(true)
    const draft = '  新消息\n第二行  '
    await input.setValue(draft)
    expect(wrapper.emitted('update:modelValue')).toEqual([
      [draft],
    ])
    await wrapper.setProps({ modelValue: draft })
    wrapper.vm.focus()
    expect(document.activeElement).toBe(input.element)
    expect(input.element.selectionStart).toBe(draft.length)
    for (const option of [
      'isComposing',
      'shiftKey',
      'altKey',
      'metaKey',
      'ctrlKey',
      'repeat',
    ]) {
      await input.trigger('keydown', { key: 'Enter', [option]: true })
    }
    await input.trigger('keydown', { key: 'Escape', isComposing: true })
    expect(wrapper.emitted('submit')).toBeUndefined()
    expect(wrapper.emitted('escape')).toBeUndefined()
    await input.trigger('keydown', { key: 'Escape' })
    expect(wrapper.emitted('escape')).toHaveLength(1)
    await input.trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('submit')).toEqual([
      [
        draft.trim(),
      ],
    ])
    expect(input.element.value).toBe(draft)
  })

  it('separates sending and disabled states and preserves host controls', async () => {
    const wrapper = mount(YlfComposer, {
      props: {
        label: 'Send',
        modelValue: 'draft',
        sending: true,
        sendingLabel: 'Sending',
        submitAttrs: { id: 'send' },
      },
      slots: { context: 'Editing', leading: '<button type="button">File</button>', send: '→' },
    })
    const input = wrapper.get('textarea')
    expect(wrapper.get('#send').attributes('aria-label')).toBe('Sending')
    expect(wrapper.get('#send').attributes('disabled')).toBeDefined()
    expect(wrapper.text()).toContain('Editing')
    expect(wrapper.text()).toContain('File')
    expect(input.element.disabled).toBe(false)
    await input.trigger('keydown', { key: 'Enter' })
    await wrapper.setProps({ sending: false, disabled: true })
    expect(input.element.disabled).toBe(true)
    await wrapper.trigger('submit')
    await wrapper.setProps({ disabled: false, modelValue: '   ' })
    await wrapper.trigger('submit')
    expect(wrapper.emitted('submit')).toBeUndefined()
  })

  it('observes width changes in the fallback and disconnects when unmounted', async () => {
    vi.stubGlobal('CSS', {
      supports: () => false,
    })
    const disconnect = vi.fn()
    const observe = vi.fn()
    vi.stubGlobal('ResizeObserver', class {
      observe = observe
      disconnect = disconnect
    })
    const wrapper = mount(YlfComposer, {
      props: { label: 'Message' },
    })
    const input = wrapper.get('textarea')
    expect(observe).toHaveBeenCalledWith(input.element)
    Object.defineProperty(input.element, 'scrollHeight', { value: 96 })
    await wrapper.setProps({
      modelValue: 'line\n'.repeat(4),
    })
    expect(input.element.style.height).toBe('96px')
    await wrapper.setProps({ modelValue: '' })
    expect(input.element.style.height).toBe('auto')
    wrapper.unmount()
    expect(disconnect).toHaveBeenCalledOnce()
  })
})
