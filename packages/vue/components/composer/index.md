---
title: Composer
title_zh: 消息输入栏
description: 自动增高的多行输入栏，支持附件入口、编辑提示和发送状态。
---

`YlfComposer` 自带表单，请独立使用。点击发送或按 Enter 提交去掉首尾空白的消息，应用收到后自行清空草稿。Shift+Enter 换行，输入法选词不会提交。只有空白时的提示会单行省略，正文可换行、滚动。

## 接口

- 用 `v-model` 绑定完整草稿。提供稳定的可访问名称 `label`，可另设 `placeholder`、`sendLabel`、`sendingLabel`。
- `sending` 阻止重复发送，仍可编辑。`disabled` 同时禁用输入和发送。插槽内的按钮由应用设置状态。
- `inputAttrs`、`submitAttrs` 直接传递 `name`、`maxlength`、`aria-describedby` 或测试标识等原生属性。
- 监听 `submit(text)`、`escape()`。调用组件实例的 `focus()` 将光标移到草稿末尾。
- `#context` 显示在输入栏上方。`#leading` 可放置 `type="button"` 的附件按钮。`#send="{ sending }"` 自定义发送按钮内的图标。

通过 `@yunlefun/vue/components/YlfComposer.vue` 引入。网络请求、文件处理和权限由应用管理。
