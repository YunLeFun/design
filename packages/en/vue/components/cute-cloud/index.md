---
title: CuteCloud
---

A rounded, friendly cloud mascot for auth cards, empty states and account pages. It provides three silhouettes, an optional blinking face, `mood` states and gaze direction, colored by `--ylf-cloud-*` tokens from `@yunlefun/ui` across light and dark themes. Decorative only: `aria-hidden="true"` and no pointer events.

## Silhouettes and expressions

- `shape` supports three fixed-aspect silhouettes: `round` (`120 × 72`), `long` (`170 × 64`) and `small` (`100 × 46`).
- Enabling `face` adds a subtle blinking face; pass `:animated="false"` when pairing with focused form inputs.
- Setting `mood="happy"` curves the eyes into `^ ^` arcs and deepens the blush.
- `look` accepts `{ x, y }` (clamped to `-1..1`) and updates the SVG `transform` attribute directly without inline `style` attributes, keeping compatibility with strict `style-src 'self'` CSPs.

## Props

| Prop       | Description                         | Type                       | Default |
| ---------- | ----------------------------------- | -------------------------- | ------- |
| `shape`    | Cloud silhouette                    | `round \| long \| small`   | `round` |
| `face`     | Show the cute face                  | `boolean`                  | `false` |
| `mood`     | Face expression                     | `calm \| happy`            | `calm`  |
| `animated` | Enable periodic eye blink           | `boolean`                  | `true`  |
| `look`     | Gaze direction (clamped to `-1..1`) | `{ x: number, y: number }` | `—`     |

## CSS variables

| Variable                | Description           | Default                  |
| ----------------------- | --------------------- | ------------------------ |
| `--ylf-cloud-highlight` | Cloud highlight fill  | `#fffefa`                |
| `--ylf-cloud-shade`     | Underside shade tint  | `#c6dff5` (mixed at 70%) |
| `--ylf-cloud-rim`       | Top-left shine stroke | `#ffffff`                |
| `--ylf-cloud-face`      | Face eyes and mouth   | `#5a7fae`                |

The shape list and types are also exported from the package root: `import { ylfCuteCloudShapes, type YlfCuteCloudShape } from '@yunlefun/vue'`.
