# @yunlefun/ui

云乐坊共用的样式、设计变量和云应用导航。只需样式时直接导入 `@yunlefun/ui/css`。CSS 和 `@yunlefun/ui/navigation` 均可独立使用，无需安装 Vue。

```sh
pnpm add @yunlefun/ui
```

## 云应用导航

从 0.6.0 开始，安装 Vue 3.5 和 Vue Router 4 或 5 的项目可以直接使用 `CloudNavigationBar`。它会根据一份配置渲染 Web 导航，或在支持 JSAPI v8 的云乐坊 iOS 应用中启用原生导航。请在 Vue Router 初始化后挂载。

在路由出口外挂载一次。示例使用 UnoCSS 的 Remix Icon 集合，已使用其他图标库的项目可将 `webIcon` 替换为能显示图标的 CSS 类。若配置放在独立 TypeScript 文件中，记得把文件纳入 CSS 扫描范围。

```vue
<script setup lang="ts">
import type { CloudNavigation } from '@yunlefun/ui/navigation'
import { CloudNavigationBar } from '@yunlefun/ui/navigation/vue'
import '@yunlefun/ui/css'
import '@yunlefun/ui/navigation.css'

const config: CloudNavigation = {
  title: '我的笔记',
  tabs: [
    {
      id: 'notes',
      title: '笔记',
      path: '/',
      sections: ['/note'],
      icon: 'note',
      webIcon: 'i-ri-book-line'
    },
    {
      id: 'search',
      title: '搜索',
      path: '/search',
      icon: 'magnifyingglass',
      webIcon: 'i-ri-search-line'
    },
  ],
  menu: [
    {
      id: 'help',
      title: '帮助',
      icon: 'questionmark.circle',
      webIcon: 'i-ri-question-line'
    },
  ],
}

function handleAction(id: string) {
  if (id === 'help')
    document.querySelector<HTMLDialogElement>('#help')?.showModal()
}
</script>

<template>
  <CloudNavigationBar :config="config" @action="handleAction" />
  <main class="content">
    <RouterView />
  </main>
  <dialog id="help">
    <form method="dialog">
      <button>关闭</button>
    </form>
  </dialog>
</template>

<style>
@media (max-width: 760px) {
  html:not(.ylf-native) .content {
    padding-bottom: calc(60px + var(--ylf-host-bottom, env(safe-area-inset-bottom, 0px)));
  }
}
</style>
```

- 默认在 Web 端渲染顶部品牌与操作，窄屏标签移至底部。可选的 `logo` 提供品牌图标，`unread` 提供要显示提示点的菜单 ID。接入 `@yunlefun/ui/css` 后自动使用云乐坊语义色。
- `path` 是本地目标。精确路由优先，`sections` 包含对应子路径。返回手势、路由跳转和历史恢复后，以确认的路由为准。未匹配时恢复网页导航。用新的配置对象更新标题或菜单。
- iOS JSAPI v8 的 `canIUse('setAppNavigation')` 和安装操作都成功后才隐藏网页控件。应用保留系统「更多」与返回入口，配置的操作进入独立的应用菜单。旧版、普通浏览器与安装失败场景继续使用网页导航。
- 可选的 `appearance` 接受 `'light'` 或 `'dark'`，适合与网页的手动选择同步。跟随系统时省略，以便响应系统明暗切换。
- 配置格式版本为数字 1。标签 2–5 个，菜单 0–6 个。每项使用全局唯一的字母开头 ID（最多 32 位，可含数字、短横线、下划线）、纯文本标题和 SF Symbols 名称。标签标题最多 12 字，其他标题最多 32 字。每次只发送界面配置，不传递路由、参数或用户数据。
- 有自定义布局时可直接使用 `useCloudNavigation(configRef, getPath, navigate, onAction)`，根据其 `native`、`hostTitle` 决定是否显示网页控件。页面安全区来自 `--ylf-host-top`、`--ylf-host-right`、`--ylf-host-bottom` 和 `--ylf-host-left`。宿主接管时无需再给标签栏占位。

## 其他框架

从 `@yunlefun/ui/navigation` 导入 `currentTab`、`navigationPayload`、`cloudHost` 和 `dispatchNavigation`。先用 `cloudHost()?.canIUse('setAppNavigation')` 检测能力。路由确认后用 `navigationPayload(config, pathname)` 生成配置，交给 `host.setAppNavigation`。仅在返回 `true` 后隐藏网页导航，收到 `ylf:navigation` 事件后用 `dispatchNavigation(config, event.detail, navigate, handleAction)` 按声明的 ID 分发操作。离开页面时移除监听并传入 `null` 清除原生导航。
