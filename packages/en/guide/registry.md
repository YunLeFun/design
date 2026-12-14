---
outline: deep
---

# Registry distribution {#registry-分发}

YunLeFun Registry follows the open shadcn-vue Registry JSON schema to distribute editable source to Vue applications; besides the `shadcn-vue` CLI, any schema-compatible client or download script can install items from `files[].target` and `dependencies`. Stable foundations remain centrally maintained through npm; Registry complements `@yunlefun/vue`.

The basic pipeline is ready for release:

| Item         | Contents                                   | Status |
| ------------ | ------------------------------------------ | ------ |
| `ylf-tokens` | Shared themes and brand `--ylf-*` tokens   | stable |
| `ylf-button` | `YlfButton.vue`, depends on shared tokens  | stable |
| `ylf-dialog` | `YlfDialog.vue`, Reka UI and shared tokens | stable |

These three are universal items. They require neither Tailwind nor an initialized `components.json`; explicit targets install into Vue + Vite projects with a `src` directory.

The new `ylf-agent` item includes `YlfAgentStatus`, `YlfAgentCard`, `YlfAgentTask` and `agent.ts`, using the same explicit installation targets and published `@yunlefun/ui@0.0.6` tokens. It is experimental source and has not been deployed to the hosted Registry. See [agent components](/en/guide/agent-ui) for local generation and application boundaries.

## Install from the online Registry {#从线上-registry-安装}

Install Button:

```bash
pnpm dlx shadcn-vue add https://design.yunle.fun/r/ylf-button.json
```

Install Dialog:

```bash
pnpm dlx shadcn-vue add https://design.yunle.fun/r/ylf-dialog.json
```

> Output follows the open shadcn Registry JSON specification: besides the `shadcn-vue` CLI, any schema-compatible CLI (such as `shadcn`), custom `fetch` installer, or AI coding assistant can fetch and write `files[].target` with `dependencies`.

Both install `ylf-tokens` (zero-Sass native CSS) through `registryDependencies`. Load it once:

```ts
import './styles/ylf-tokens.css'
```

Use the copied components:

```vue
<script setup lang="ts">
import YlfButton from './components/ui/YlfButton.vue'
import YlfDialog from './components/ui/YlfDialog.vue'
</script>

<template>
  <YlfButton variant="accent" tone="sun">
    Start creating
  </YlfButton>
  <YlfDialog title="Confirm publication" description="All visitors will be able to see it." close-label="Close">
    Your creation
  </YlfDialog>
</template>
```

Dialogs without visible titles need a meaningful `accessible-title`, rendered for assistive technology. Set `close-label="Close"` when using English interfaces.

> Universal refers to Tailwind/components.json independence, not arbitrary directory inference. URL installation currently assumes a `src` directory.

## Build and verification {#构建与验证}

Generate Registry JSON:

```bash
pnpm registry:build
```

Run complete local acceptance:

```bash
pnpm registry:verify
```

The verifier creates three temporary Vue + Vite projects and separately installs Agent, Button and Dialog by URL before running type checks and production builds. Agent uses published npm tokens; Button and Dialog recursively install token source. Installed components, types and tokens are compared byte for byte with authoritative files.

Repeat against the deployed Registry:

```bash
YLF_REGISTRY_BASE_URL=https://design.yunle.fun/r pnpm registry:verify
```

## Source and generated artifacts {#源码与生成物}

`registry.json` declares relationships; output is generated from package source:

```text
packages/ui/tokens/source.mjs ─→ tokens.css ─→ ylf-tokens.json
                                                       ↑
packages/vue/components/YlfButton.vue ─────────→ ylf-button.json
packages/vue/components/YlfDialog.vue ─────────→ ylf-dialog.json
```

Button and Dialog reuse remote tokens through `registryDependencies`. They do not carry separate copies. Rebuild after editing package source; maintain no Registry specific implementations.

## Release criteria {#发布门槛}

1. `pnpm registry:build` builds every item from authoritative source and outputs valid shadcn Registry JSON schemas.
2. Button and Dialog install independently by URL into fresh Vue + Vite projects.
3. Dependencies, tokens, Portal, type checks and production builds pass.
4. Dialogs retain accessible names and omit empty `aria-describedby` when no description exists.
5. Generated source matches authoritative package files.
6. Unit tests, documentation and Nuxt 4 integration builds pass.

Future items should prioritize editable Blocks such as Data Table, login, settings and AI conversations. npm remains the preferred channel for basic controls.
