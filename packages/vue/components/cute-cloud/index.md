---
title: CuteCloud
title_zh: 卡通小云
---

圆润简洁的卡通云朵插画，用于认证卡片、空状态和个人中心等轻松场景：支持三种轮廓、可选小脸表情、`mood` 切换以及视线跟随。配色同样来自 `@yunlefun/ui` 的 `--ylf-cloud-*` token，随明暗主题自动切换。纯装饰，`aria-hidden="true"`，不接收指针事件。

## 轮廓与表情

- `shape` 支持三种固定比例的轮廓：`round`（`120 × 72`）、`long`（`170 × 64`）、`small`（`100 × 46`）。
- 开启 `face` 后会渲染一张默认就会偶尔眨眼的小脸；表单输入密码或需要静态装饰时可传入 `:animated="false"` 暂停眨眼。
- `mood="happy"` 时眼睛眯成 `^ ^` 微笑弧线并加深腮红。
- `look` 传入 `{ x, y }`（均限制在 `-1..1`）可让眼睛看向指定方向，并使用 SVG `transform` 属性驱动，兼容严格的 `style-src 'self'` CSP。

## Props

| 属性       | 说明                       | 类型                       | 默认值  |
| ---------- | -------------------------- | -------------------------- | ------- |
| `shape`    | 云朵轮廓                   | `round \| long \| small`   | `round` |
| `face`     | 是否显示小脸表情           | `boolean`                  | `false` |
| `mood`     | 小脸心情                   | `calm \| happy`            | `calm`  |
| `animated` | 是否启用眨眼动画           | `boolean`                  | `true`  |
| `look`     | 视线方向（自动钳制 -1..1） | `{ x: number, y: number }` | `—`     |

## CSS 变量

| 变量                    | 说明         | 默认值                   |
| ----------------------- | ------------ | ------------------------ |
| `--ylf-cloud-highlight` | 云朵亮面底色 | `#fffefa`                |
| `--ylf-cloud-shade`     | 底部阴影色调 | `#c6dff5`（按 70% 混入） |
| `--ylf-cloud-rim`       | 左上角高光   | `#ffffff`                |
| `--ylf-cloud-face`      | 五官线条颜色 | `#5a7fae`                |

轮廓列表与类型也可从包根入口导出：`import { ylfCuteCloudShapes, type YlfCuteCloudShape } from '@yunlefun/vue'`。
