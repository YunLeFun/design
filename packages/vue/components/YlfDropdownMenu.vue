<script lang="ts" setup>
import { DropdownMenuContent, DropdownMenuItem, DropdownMenuPortal, DropdownMenuRoot, DropdownMenuSeparator, DropdownMenuTrigger } from 'reka-ui'

defineOptions({ inheritAttrs: false })

defineProps<{
  items: readonly MenuItem[]
  portalTo?: string | HTMLElement
}>()

const emit = defineEmits<{ select: [value: string] }>()

interface MenuItem {
  label?: string
  value?: string
  disabled?: boolean
  /** 渲染成分隔线 */
  separator?: boolean
}

const open = defineModel<boolean>('open', { default: false })
</script>

<template>
  <DropdownMenuRoot v-model:open="open">
    <DropdownMenuTrigger as-child>
      <slot name="trigger" />
    </DropdownMenuTrigger>
    <DropdownMenuPortal :to="portalTo">
      <DropdownMenuContent v-bind="$attrs" class="ylf-menu" :side-offset="6" :collision-padding="16" align="start">
        <template v-for="(it, i) in items" :key="i">
          <DropdownMenuSeparator v-if="it.separator" class="ylf-menu__sep" />
          <DropdownMenuItem
            v-else
            class="ylf-menu__item"
            :disabled="it.disabled"
            @select="it.value !== undefined && emit('select', it.value)"
          >
            {{ it.label }}
          </DropdownMenuItem>
        </template>
      </DropdownMenuContent>
    </DropdownMenuPortal>
  </DropdownMenuRoot>
</template>

<style>
.ylf-menu {
  z-index: var(--ylf-z-popover, 105);
  box-sizing: border-box;
  min-width: min(180px, var(--reka-dropdown-menu-content-available-width, 100vw));
  max-width: var(--reka-dropdown-menu-content-available-width, calc(100vw - 32px));
  max-height: var(--reka-dropdown-menu-content-available-height, calc(100dvh - 32px));
  overflow: auto;
  overflow-wrap: anywhere;
  overscroll-behavior: contain;
  padding: 6px;
  background: var(--ylf-glass-popover-bg, var(--ylf-c-surface, #fff));
  border: 1px solid var(--ylf-c-border, #e2e8f0);
  border-radius: var(--ylf-radius, 14px);
  box-shadow: var(--ylf-glass-shadow, var(--ylf-shadow-panel));
  -webkit-backdrop-filter: var(--ylf-glass-popover-blur, none);
  backdrop-filter: var(--ylf-glass-popover-blur, none);
  transform-origin: var(--reka-dropdown-menu-content-transform-origin);
}

.ylf-menu[data-state='open'] {
  animation: ylf-menu-in var(--ylf-duration-enter, 240ms) var(--ylf-ease-standard, cubic-bezier(0.2, 0, 0, 1));
}

.ylf-menu[data-state='closed'] {
  animation: ylf-menu-out var(--ylf-duration-exit, 160ms) var(--ylf-ease-standard, cubic-bezier(0.2, 0, 0, 1));
}

.ylf-menu[data-side='bottom'] {
  --_enter-y: -4px;
}

.ylf-menu[data-side='top'] {
  --_enter-y: 4px;
}

.ylf-menu[data-side='left'] {
  --_enter-x: 4px;
}

.ylf-menu[data-side='right'] {
  --_enter-x: -4px;
}

.ylf-menu__item {
  display: flex;
  align-items: center;
  padding: 8px 12px;
  font-size: var(--ylf-text-sm, 0.875rem);
  color: var(--ylf-c-text, #0f172a);
  border-radius: var(--ylf-control-radius-sm, var(--ylf-radius-sm, 10px));
  cursor: pointer;
  user-select: none;
  outline: none;
  transition: background var(--ylf-duration-fast, 160ms) var(--ylf-ease-standard, cubic-bezier(0.2, 0, 0, 1));
}

.ylf-menu__item[data-highlighted] {
  background: var(--ylf-c-brand-soft, #f0f7ff);
  color: var(--ylf-c-brand, #006aeb);
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--ylf-c-brand, #006aeb) 12%, transparent);
}

.ylf-menu__item[data-disabled] {
  opacity: var(--ylf-disabled-opacity, 0.48);
  pointer-events: none;
}

.ylf-menu__sep {
  height: 1px;
  margin: 6px 4px;
  background: var(--ylf-c-border, #e2e8f0);
}

@media (pointer: coarse) {
  .ylf-menu__item {
    box-sizing: border-box;
    min-height: var(--ylf-touch-target, 44px);
  }
}

@keyframes ylf-menu-in {
  from {
    opacity: 0;
    transform: translate(var(--_enter-x, 0), var(--_enter-y, 0)) scale(0.96);
  }
}

@keyframes ylf-menu-out {
  to {
    opacity: 0;
    transform: scale(0.97);
  }
}

@media (prefers-reduced-motion: reduce) {
  .ylf-menu[data-state] {
    animation: none;
  }

  .ylf-menu__item {
    transition: none;
  }
}
</style>
