---
title: Composer
title_zh: 消息输入栏
description: A growing message field with accessible send and attachment controls.
---

Use `YlfComposer` as a standalone form. It emits trimmed text on **Send** or Enter and leaves clearing the draft to the host. Shift+Enter keeps line breaks. IME candidate selection does not submit. Only the empty hint is ellipsized.

## API

- `v-model` holds the full draft. Supply a stable accessible `label` and optional `placeholder`, `sendLabel` and `sendingLabel`.
- `sending` blocks repeated submissions while editing remains available. `disabled` locks the input and submit button. Set the state of any extra controls in the host.
- `inputAttrs` and `submitAttrs` pass attributes such as `name`, `maxlength`, `aria-describedby` or test IDs to native elements.
- Listen for `submit(text)` and `escape()`. Call `focus()` on a component ref to move the caret to the end.
- `#context` appears above the bar. Use `#leading` for a button with `type="button"` and `#send="{ sending }"` for the icon inside the submit button.

Import from `@yunlefun/vue/components/YlfComposer.vue`. Keep network calls, file handling and permissions in the application.
