---
outline: deep
---

# 应用迁移

本页跟踪从各应用自有样式迁移到云乐坊设计系统的边界。设计系统更新、npm 发布、应用升级和线上部署是不同步骤。

## `@yunlefun/vue@0.12.0` 小云默认头像 {#cloud-avatar}

[YlfAvatar](/vue/components/avatar/) 在缺图、加载中或加载失败时立即显示小云，取消了原来的 200 毫秒等待。需要保留首字时，继续通过 `fallback` 传入文字。使用 `size="xs"` 可显示 22 像素头像。

从 `@yunlefun/vue` 导入 `ylfAvatarSky`，将 `ylfAvatarSky(userId)` 的结果传给 `sky`。沿用主站的八组配色，用户改名后颜色保持不变。应用仍负责校验图片地址和展示会员标记。

## `@yunlefun/vue@0.11.0` 消息输入与句内编辑 {#composer}

[消息输入栏](/vue/components/composer/) 复用多行编辑、输入法处理和发送状态，应用负责草稿与提交。横向 `YlfNavigation` 使用 `appearance="pill"` 后可移除对内部下划线变量的覆盖。`YlfInput` 和 `YlfSelect` 支持 `appearance="inline"`，适合直接在句中编辑短值。原有表单和导航默认外观保持兼容。

## `@yunlefun/ui@0.6.0` 云应用导航 {#cloud-navigation}

在 Vue 3.5 与 Vue Router 4 或 5 项目中，从 `@yunlefun/ui/navigation/vue` 导入 `CloudNavigationBar`，并在主题样式后导入 `@yunlefun/ui/navigation.css`。将应用的标签、菜单和外观设置传入 `config`。网页和云乐坊 iOS 共用这份配置，宿主确认接管后才会隐藏网页导航。

其他框架可以直接使用 `@yunlefun/ui/navigation`。原有 CSS 入口保持兼容，Vue 依赖可选。[查看接入示例](https://github.com/YunLeFun/design/blob/main/packages/ui/README.md)

## `@yunlefun/ui@0.5.0`：UnoCSS Wind4 原生预设与字体栈 {#unocss-wind4}

- **`@yunlefun/ui/unocss` 原生收敛为 UnoCSS Wind4**：`presetYunlefun()` 直接输出 Wind4 主题键（`colors`、`radius`、`font`、`shadow`）与 `z-ylf-*` 规则，移除 Wind3 旧键（`borderRadius`、`fontFamily`、`boxShadow`、`zIndex`）。使用 `presetWind4()` 的消费项目升级到 `@yunlefun/ui@^0.5.0` 后，可直接传 `presetYunlefun()` 并删除本地 Wind4 兼容适配层；圆角统一使用唯一规范名 `rounded-ylf-2xs` / `xs` / `sm` / `rounded-ylf` / `lg` / `xl` / `pill`（无 `rounded-ylf-md`）。
- **系统拉丁字体优先**：`--ylf-font-heading`、`--ylf-font-body` 与 `--ylf-font-ui` 调整为系统拉丁字体（`-apple-system`、`BlinkMacSystemFont`、`'Segoe UI'`、`Roboto`）优先于 CJK 回退字体，并将 `system-ui` 置于 `'Segoe UI'` 之后。

## 悬浮控件与工作台 {#glass}

一起升级 `@yunlefun/ui@0.4.0`、`@yunlefun/vue@0.10.1` 和 `vitepress-theme-yunlefun@0.5.2`。原有 `--ylf-glass-bg`、`--ylf-glass-blur` 和 UnoCSS 的 `ylf-glass` 继续可用。使用 `Record<YlfStatus, …>` 穷举状态的应用需要补充 `draft`。

| 位置                 | UnoCSS              | CSS 背景与滤镜                                                            |
| -------------------- | ------------------- | ------------------------------------------------------------------------- |
| 吸顶导航、悬浮工具栏 | `ylf-glass-chrome`  | `--ylf-glass-chrome-bg`、`--ylf-glass-chrome-blur`                        |
| 独立菜单、命令面板   | `ylf-glass-popover` | `--ylf-glass-popover-bg`、`--ylf-glass-popover-blur`                      |
| 媒体上的小型控件     | `ylf-glass-hud`     | `--ylf-glass-hud-bg`、`--ylf-glass-hud-blur`，搭配 `--ylf-glass-hud-text` |

借鉴 [Apple 的分层建议](https://developer.apple.com/videos/play/wwdc2025/219/)，每个悬浮区域只在容器上做一次背景模糊。按钮使用填色反馈，正文、列表和表单保持实底。舞台用 `--ylf-c-stage`。系统要求减少透明度、增强对比度、使用强制颜色，或浏览器不支持背景模糊时，这三组变量自动切换到实底并关闭滤镜。减少动态效果单独控制动效。

## 当前状态

| 范围                         | 状态                                                           |
| ---------------------------- | -------------------------------------------------------------- |
| 仓库与文档名称               | 仓库名为 Design；中文品牌名为云乐坊，英文为 YunLeFun           |
| Design / UI 的边界与子包职责 | 已在设计库文档统一                                             |
| 共享主题                     | 当前源码采用晴空蓝为主、高饱和纯色点缀                         |
| Vue 组件与文档站             | 使用共享 token，保留品牌展示变体                               |
| npm 包与线上 Registry        | npm 已发布共享 token 与 Vue 组件；Registry 仍需按版本验收      |
| 主站                         | 已加载 `@yunlefun/ui/css`；仍保留业务 `App*` 封装              |
| 其他应用                     | 尚未逐个完成依赖和视觉验收                                     |
| 文档域名                     | 统一为 `design.yunle.fun`；旧域名 301 跳转并保留路径和查询参数 |

## 主站需要收敛的差异

| 项目           | 当前实现                                        | 迁移目标                                                   |
| -------------- | ----------------------------------------------- | ---------------------------------------------------------- |
| 品牌主色       | 主站晴空蓝，共享库原为鸢尾紫                    | 共享库已采用晴空蓝，应用接入同一来源                       |
| 变量来源       | 主站加载 `@yunlefun/ui/css`，仍保留业务主题变量 | 逐步用共享 token 映射可复用的框架变量，保留业务专属值      |
| 字体角色       | 主站有站酷小薇展示字和本地字体子集              | 产品标题与正文先统一角色，特殊展示字体在品牌模块内显式使用 |
| 控件接口       | `AppButton` 等转换旧 API                        | 按页面渐进替换，最终使用 `Ylf*` 公共接口                   |
| 云景和会员样式 | `SkyScene`、`SkyHero`、`MemberPass` 与业务绑定  | 分离展示数据后再判断能否成为品牌模块                       |

## 站点导航回流（2026-10-04）

主站已验证的间距与状态规则现已沉淀为 `YlfNavigation`、`YlfNavigationLink` 和 `YlfNavigationTrigger`，见[站点导航](/vue/components/navigation/)。当前为 Design 源码新增能力，尚未发布新的 npm 版本；主站继续使用现有本地实现。

共享包发布后，应用升级固定版本，用 `YlfNavigationLink as-child` 包裹现有 `NuxtLink`，用 `YlfNavigationTrigger` 替换站点菜单触发器，再移除对应局部导航 CSS。保持现有路由判定、菜单内容、登录槽与抽屉行为，并复验当前页旁的键盘焦点、菜单焦点恢复、明暗主题及手机布局。

## 变量适配

业务应用先加载共享样式，再在自身主题边界内声明兼容别名。下列是**迁移映射示例**，目前不是已发布的适配模块：

```css
:root,
.dark {
  --ui-primary: var(--ylf-c-brand);
  --ui-bg: var(--ylf-c-bg);
  --ui-bg-muted: var(--ylf-c-bg-soft);
  --ui-bg-elevated: var(--ylf-c-surface);
  --ui-text: var(--ylf-c-text);
  --ui-text-muted: var(--ylf-c-text-2);
  --ui-border: var(--ylf-c-border);
  --ylf-surface: var(--ylf-c-surface);

  --background: var(--ylf-c-bg);
  --foreground: var(--ylf-c-text);
  --primary: var(--ylf-c-brand);
  --primary-foreground: var(--ylf-c-text-on-accent);
}
```

映射只从共享 token 指向框架变量，避免循环引用。接入时移除主站相同变量的旧硬编码值，并检查 CSS 顺序、嵌套主题和 Portal；不要只追加一段样式就宣称迁移完成。

## 迁移顺序

1. 发布并固定共享包版本，安装主题，验证明暗模式和样式加载顺序。
2. 用首页验证品牌表达，用探索页验证卡片与筛选，用设置页验证表单与状态。
3. 在这些真实页面中确定公共组件接口和组合方式，再推广到登录、个人中心、会员与钱包。
4. 对每个应用记录替换范围、验证结果和剩余例外，最后移除不再需要的旧样式与封装。

登录请求、支付状态机、权限判断和数据获取继续由应用负责。设计库接收展示所需的 props 和状态，并通过事件让应用完成业务动作。
