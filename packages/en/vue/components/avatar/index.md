---
title: Avatar
---

Avatar uses [Reka UI](https://reka-ui.com) to manage image loading. Xiaoyun appears immediately when a photo is missing, loading, or unavailable. A successfully loaded photo replaces the cloud.

## Props

| Prop       | Description                        | Type                   | Default |
| ---------- | ---------------------------------- | ---------------------- | ------- |
| `src`      | Image URL validated by the app     | `string`               | —       |
| `alt`      | Alternative text                   | `string`               | `''`    |
| `sky`      | Cloud palette index from 0 to 7    | `number`               | `0`     |
| `fallback` | Optional text to replace the cloud | `string`               | `''`    |
| `size`     | Size                               | `xs \| sm \| md \| lg` | `md`    |

Use `ylfAvatarSky(userId)` from `@yunlefun/vue` to keep the color stable across renames. A server can pass just the palette index to the UI. Neither the default image nor the color needs to be stored in the profile.

Give meaningful avatars a complete `alt`, such as the owner's name. The fallback retains it when the image fails. If the name appears beside the avatar, use `aria-hidden="true"` to avoid repeating it.
