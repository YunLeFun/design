<script setup lang="ts">
import { computed, getCurrentInstance, useTemplateRef } from 'vue'

withDefaults(defineProps<{
  /** Fit an editable value into a sentence. */
  appearance?: 'field' | 'inline'
  size?: 'sm' | 'md'
  invalid?: boolean
}>(), { appearance: 'field', size: 'md', invalid: false })

const model = defineModel<string>()
const instance = getCurrentInstance()
const isControlled = computed(() => {
  if (model.value !== undefined)
    return true
  const rawProps = instance?.vnode.props
  return Boolean(rawProps && ('modelValue' in rawProps || 'model-value' in rawProps || 'onUpdate:modelValue' in rawProps || 'onUpdate:model-value' in rawProps))
})
const input = useTemplateRef<HTMLInputElement>('input')

function focus() {
  input.value?.focus()
}

defineExpose({ input, focus })
</script>

<template>
  <input
    v-if="isControlled"
    ref="input"
    v-model="model"
    class="ylf-input"
    :data-size="size"
    :data-appearance="appearance"
    :aria-invalid="invalid || undefined"
  >
  <input
    v-else
    ref="input"
    class="ylf-input"
    :data-size="size"
    :data-appearance="appearance"
    :aria-invalid="invalid || undefined"
  >
</template>

<style>
.ylf-input {
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  height: var(--ylf-control-h, 44px);
  padding: 0 14px;
  border: 1px solid var(--ylf-c-border-control, #cbd5e1);
  border-radius: var(--ylf-control-radius, var(--ylf-radius, 14px));
  background: var(--ylf-c-surface, #fff);
  color: var(--ylf-c-text, #0f172a);
  font-family: var(--ylf-font-body, inherit);
  font-size: var(--ylf-control-font-size, 0.9375rem);
  line-height: 1.5;
  box-shadow: var(--ylf-shadow-control);
  transition:
    border-color var(--ylf-duration-fast, 160ms) var(--ylf-ease-standard, cubic-bezier(0.2, 0, 0, 1)),
    box-shadow var(--ylf-duration-fast, 160ms) var(--ylf-ease-standard, cubic-bezier(0.2, 0, 0, 1));
}
.ylf-input[data-appearance='inline'] {
  width: auto;
  max-width: 100%;
  vertical-align: middle;
  font-variant-numeric: tabular-nums;
  font-weight: 550;
  color: var(--ylf-c-brand, #006aeb);
  background: var(--ylf-c-brand-soft, #f0f7ff);
  border-color: transparent;
  box-shadow: none;
}
.ylf-input::placeholder {
  color: var(--ylf-c-placeholder, var(--ylf-c-text-3, #5a697e));
}
.ylf-input:hover:not(:disabled, :read-only) {
  border-color: color-mix(in srgb, var(--ylf-c-brand, #006aeb) 52%, var(--ylf-c-border-control, #cbd5e1));
}
.ylf-input:focus-visible {
  border-color: var(--ylf-ring-color, var(--ylf-c-brand, #006aeb));
  box-shadow: var(--ylf-shadow-focus);
  outline: var(--ylf-ring-width, 2px) solid transparent;
}
.ylf-input[aria-invalid='true'] {
  border-color: var(--ylf-status-danger-text, #b91c1c);
}
.ylf-input[aria-invalid='true']:focus-visible {
  border-color: var(--ylf-status-danger-text, #b91c1c);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--ylf-status-danger-text, #b91c1c) 14%, transparent);
  outline: var(--ylf-ring-width, 2px) solid transparent;
}
.ylf-input:disabled {
  opacity: var(--ylf-disabled-opacity, 0.48);
  cursor: not-allowed;
}
.ylf-input[data-size='sm'] {
  height: var(--ylf-control-h-sm, 34px);
  padding: 0 10px;
  border-radius: var(--ylf-control-radius-sm, var(--ylf-radius-sm, 10px));
  font-size: var(--ylf-control-font-size-sm, 0.8125rem);
}
@media (pointer: coarse) {
  .ylf-input {
    min-height: var(--ylf-touch-target, 44px);
    height: max(var(--ylf-control-h, 44px), var(--ylf-touch-target, 44px));
    font-size: max(1rem, var(--ylf-control-font-size, 0.9375rem));
  }
  .ylf-input[data-size='sm'] {
    min-height: var(--ylf-touch-target, 44px);
    height: max(var(--ylf-control-h-sm, 34px), var(--ylf-touch-target, 44px));
    font-size: max(1rem, var(--ylf-control-font-size-sm, 0.8125rem));
  }
}
@media (prefers-reduced-motion: reduce) {
  .ylf-input {
    transition: none;
  }
}
</style>
