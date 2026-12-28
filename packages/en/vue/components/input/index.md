---
title: Input
description: A shared native text field with comfortable and compact density.
---

Use `appearance="inline"` for an editable phrase such as a time. The default is `field`. Supply a label and limit the width to the expected value.

`YlfInput` keeps native input behavior and shares the Select control geometry. Use a visible label; describe invalid values with text connected by `aria-describedby`.

## Props

| Prop         | Description                                                   | Type                  | Default     |
| ------------ | ------------------------------------------------------------- | --------------------- | ----------- |
| `modelValue` | Text value (`v-model`); omit for an uncontrolled native input | `string \| undefined` | `undefined` |
| `appearance` | Visual variant (form field or inline editable phrase)         | `field \| inline`     | `field`     |
| `size`       | Control density                                               | `sm \| md`            | `md`        |
| `invalid`    | Expose an invalid value                                       | `boolean`             | `false`     |

Omitting `v-model` / `modelValue` renders an uncontrolled `<input>` so Vue re-renders never overwrite browser-autofilled values (recommended for sign-in password fields). Because `.ylf-input` styles are unscoped, they can also be reused directly on custom native `<input>` elements. The component exposes `input` (`HTMLInputElement | null`) and `focus()` via template ref.

Native attributes and events such as `id`, `name`, `type`, `required`, `disabled`, `readonly`, `placeholder`, `autocomplete`, `input` and `blur` are forwarded to the input. Native composition events retain IME input behavior. This component is for text values; use a dedicated numeric control for numeric parsing.

The default target is at least 44px tall. Compact controls are 34px and grow to 44px for coarse pointers. The error state does not replace a visible error message.
