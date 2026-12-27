// @vitest-environment happy-dom
import type { CloudNavigation } from '../packages/ui/navigation'
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import { currentTab, dispatchNavigation, hostInsets, navigationPayload } from '../packages/ui/navigation'
import { CloudNavigationBar } from '../packages/ui/navigation/vue'

const config: CloudNavigation = {
  title: '笔记',
  tabs: [
    {
      id: 'notes',
      title: '笔记',
      path: '/',
      sections: ['/note'],
      icon: 'note',
      webIcon: 'notes-icon',
    },
    {
      id: 'search',
      title: '搜索',
      path: '/search',
      icon: 'magnifyingglass',
      webIcon: 'search-icon',
    },
  ],
  menu: [
    {
      id: 'help',
      title: '帮助',
      icon: 'questionmark.circle',
      webIcon: 'help-icon',
    },
  ],
}

enableAutoUnmount(cleanup => afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
}))

async function render(install?: (payload: ReturnType<typeof navigationPayload>) => Promise<boolean>) {
  if (install) {
    vi.stubGlobal('ylf', {
      inYunleApp: true,
      getEnv: async () => ({ platform: 'ios', titleBarVisible: true }),
      canIUse: async (name: string) => name === 'setAppNavigation',
      setAppNavigation: install,
    })
  }
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      {
        path: '/:rest(.*)*',
        component: {
          render: () => null,
        },
      },
    ],
  })
  await router.push('/note/42')
  const wrapper = mount(CloudNavigationBar, {
    props: { config },
    global: {
      plugins: [router],
    },
  })
  await flushPromises()
  return { wrapper, router }
}

describe('cloud navigation', () => {
  it('keeps destinations local and only dispatches configured IDs', () => {
    expect(currentTab(config, '/note/42/')?.id).toBe('notes')
    expect(navigationPayload(config, '/notebook')).toBeNull()
    const payload = navigationPayload({ ...config, menu: [], appearance: 'dark' }, '/search/')
    expect(payload?.appearance).toBe('dark')
    expect(payload?.tabs[0]).toEqual({ id: 'notes', title: '笔记', icon: 'note' })
    const navigate = vi.fn()
    const action = vi.fn()
    for (const detail of [
      { kind: 'tab', id: 'help' },
      { kind: 'menu', id: 'notes' },
      null,
      { kind: 'tab', id: 'search', path: '/other' },
    ])
      dispatchNavigation(config, detail, navigate, action)
    expect(navigate).toHaveBeenCalledExactlyOnceWith('/search')
    expect(action).not.toHaveBeenCalled()
  })

  it('reserves only edges and floating controls not covered by the host', () => {
    const env = {
      platform: 'ios',
      titleBarVisible: true,
      safeAreaInsets: {
        top: 47,
        bottom: 34,
        left: 20,
        right: 0,
      },
      capsuleRect: { y: 50, height: 44 },
    }
    expect(hostInsets(env, true)).toEqual({
      top: 0,
      bottom: 0,
      left: 20,
      right: 0,
    })
    expect(hostInsets(env, false).bottom).toBe(34)
    expect(hostInsets({ ...env, titleBarVisible: false }, false).top).toBe(100)
    expect(hostInsets({ ...env, titleBarVisible: false, capsuleVisible: false }, false).top).toBe(47)
  })

  it('renders links and actions in a standalone web router', async () => {
    const { wrapper } = await render()
    expect(wrapper.get('nav .selected').text()).toBe('笔记')
    expect(wrapper.get('nav a[href="/search"] i').classes()).toContain('search-icon')
    await wrapper.get('button').trigger('click')
    expect(wrapper.emitted('action')).toEqual([
      ['help'],
    ])
  })

  it('waits for acknowledgement, synchronizes routed events and clears on rejection', async () => {
    let confirm!: (ok: boolean) => void
    const install = vi.fn(async (_payload: ReturnType<typeof navigationPayload>) => true)
      .mockImplementationOnce(() => new Promise<boolean>((resolve) => { confirm = resolve }))
    const { wrapper, router } = await render(install)
    expect(wrapper.find('nav').exists()).toBe(true)
    confirm(true)
    await flushPromises()
    expect(wrapper.find('nav').exists()).toBe(false)
    window.dispatchEvent(new CustomEvent('ylf:navigation', {
      detail: { kind: 'menu', id: 'help' },
    }))
    window.dispatchEvent(new CustomEvent('ylf:navigation', {
      detail: { kind: 'tab', id: 'search' },
    }))
    await flushPromises()
    expect(wrapper.emitted('action')).toEqual([
      ['help'],
    ])
    expect(router.currentRoute.value.path).toBe('/search')
    expect(install).toHaveBeenLastCalledWith(navigationPayload(config, '/search'))
    install.mockRejectedValueOnce(new Error('unavailable'))
    await router.push('/')
    await flushPromises()
    expect(install).toHaveBeenLastCalledWith(null)
    expect(wrapper.find('nav').exists()).toBe(true)
    expect(document.documentElement.classList.contains('ylf-native')).toBe(false)
  })
})
