<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, useTemplateRef, watch } from 'vue'

const props = withDefaults(defineProps<{
  /** Accessible name for the textarea and the form, independent of the hint. */
  label: string
  placeholder?: string
  sendLabel?: string
  sendingLabel?: string
  /** Keep editing available during submission. */
  sending?: boolean
  disabled?: boolean
  /** Additional attributes, e.g. name, maxlength, aria-describedby or a test ID. */
  inputAttrs?: Record<string, unknown>
  submitAttrs?: Record<string, unknown>
}>(), {
  placeholder: '',
  sendLabel: '发送',
  sendingLabel: '发送中',
})

const emit = defineEmits<{
  submit: [text: string]
  escape: []
}>()

const model = defineModel<string>({ default: '' })
const field = useTemplateRef<HTMLTextAreaElement>('field')
const canSubmit = computed(() => !props.disabled && !props.sending && Boolean(model.value.trim()))

function focus() {
  const input = field.value
  input?.focus()
  input?.setSelectionRange(input.value.length, input.value.length)
}

defineExpose({ focus })

function submit() {
  if (canSubmit.value)
    emit('submit', model.value.trim())
}

function onKeydown(event: KeyboardEvent) {
  // WebKit can finish composition just before the final candidate-selection key.
  if (event.defaultPrevented || event.isComposing || event.keyCode === 229)
    return
  if (event.key === 'Escape')
    emit('escape')
  if (event.key === 'Enter' && !event.shiftKey && !event.ctrlKey && !event.altKey && !event.metaKey) {
    event.preventDefault()
    if (!event.repeat)
      field.value?.form?.requestSubmit()
  }
}

// Older engines need to measure restored drafts and changes to column width.
let observer: ResizeObserver | undefined
let nativeSizing = true
function resize() {
  const input = field.value
  if (nativeSizing || !input)
    return
  input.style.height = 'auto'
  if (input.value)
    input.style.height = `${input.scrollHeight}px`
}

onMounted(() => {
  nativeSizing = globalThis.CSS?.supports?.('field-sizing', 'content') ?? false
  if (nativeSizing || !field.value)
    return
  resize()
  if (typeof ResizeObserver !== 'undefined') {
    let width = -1
    observer = new ResizeObserver(([entry]) => {
      if (entry && entry.contentRect.width !== width) {
        width = entry.contentRect.width
        resize()
      }
    })
    observer.observe(field.value)
  }
})
watch(model, resize, { flush: 'post' })
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <form class="ylf-composer" :aria-label="label" @submit.prevent="submit">
    <slot name="context" />
    <div class="ylf-composer__bar" :class="{ 'ylf-composer__bar--leading': $slots.leading }">
      <slot name="leading" />
      <div class="ylf-composer__editor">
        <textarea
          ref="field"
          v-bind="inputAttrs"
          v-model="model"
          rows="1"
          :aria-label="label"
          :placeholder="placeholder"
          :disabled="disabled"
          @keydown="onKeydown"
        />
        <span v-if="placeholder" class="ylf-composer__hint" aria-hidden="true">{{ placeholder }}</span>
      </div>
      <button
        v-bind="submitAttrs"
        class="ylf-composer__send"
        type="submit"
        :disabled="!canSubmit"
        :aria-label="sending ? sendingLabel : sendLabel"
        :aria-busy="sending || undefined"
        :title="sending ? sendingLabel : sendLabel"
      >
        <slot name="send" :sending="sending">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path v-if="sending" d="M5 12h1m5.5 0h1m5.5 0h1" />
            <path v-else d="M12 20V4m-7 7 7-7 7 7" />
          </svg>
        </slot>
      </button>
    </div>
  </form>
</template>

<style scoped>
.ylf-composer {
  display: grid;
  gap: var(--ylf-space-2, 8px);
  min-width: 0;
  grid-template-columns: minmax(0, 1fr);
  font-family: var(--ylf-font-body, inherit);
}
.ylf-composer__bar {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: end;
  gap: var(--ylf-space-1, 4px);
  padding: var(--ylf-space-1, 4px);
  padding-inline-start: var(--ylf-space-4, 16px);
  border: 1px solid var(--ylf-c-border-control, #cbd5e1);
  border-radius: var(--ylf-radius-xl, 28px);
  background: var(--ylf-c-surface-raised, var(--ylf-c-surface, #fff));
  box-shadow: var(--ylf-glass-shadow, none);
  transition:
    border-color var(--ylf-duration-fast, 160ms),
    box-shadow var(--ylf-duration-fast, 160ms);
}
.ylf-composer__bar--leading {
  grid-template-columns: auto minmax(0, 1fr) auto;
  padding-inline-start: var(--ylf-space-1, 4px);
}
@media (prefers-reduced-transparency: no-preference) and (forced-colors: none) {
  @supports (backdrop-filter: blur(1px)) {
    .ylf-composer__bar {
      background: var(--ylf-glass-chrome-bg, var(--ylf-c-surface, #fff));
      backdrop-filter: var(--ylf-glass-chrome-blur, none);
    }
  }
}
.ylf-composer__bar:focus-within {
  border-color: var(--ylf-c-brand, #006aeb);
  box-shadow: var(--ylf-shadow-focus, 0 0 0 3px var(--ylf-ring-soft, transparent));
}
.ylf-composer__editor {
  position: relative;
  min-width: 0;
  font-size: 1rem;
  line-height: 1.5;
  margin-block: max(0px, (var(--ylf-touch-target, 44px) - 1lh) / 2);
}
.ylf-composer__editor textarea {
  field-sizing: content;
  display: block;
  box-sizing: border-box;
  width: 100%;
  min-height: 1lh;
  max-height: min(7lh, 28dvh);
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  resize: none;
  outline: none;
  font: inherit;
  color: var(--ylf-c-text, #0f172a);
  caret-color: var(--ylf-c-brand, #006aeb);
  overflow-wrap: anywhere;
  overflow-y: auto;
}
@supports (height: round(down, 10vh, 1lh)) {
  .ylf-composer__editor textarea {
    max-height: min(7lh, round(down, 28dvh, 1lh));
  }
}
@media (max-height: 540px) {
  .ylf-composer__bar:has([aria-expanded='true']) textarea {
    max-height: 2lh;
  }
}
/* Keep the native placeholder for assistive technology. Only the visual hint truncates. */
.ylf-composer__editor textarea:placeholder-shown,
.ylf-composer__editor textarea::placeholder {
  overflow: hidden;
  white-space: nowrap;
}
.ylf-composer__editor textarea:placeholder-shown {
  max-height: 1lh;
}
.ylf-composer__editor textarea::placeholder {
  opacity: 0;
}
.ylf-composer__hint {
  position: absolute;
  inset: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  pointer-events: none;
  user-select: none;
  color: var(--ylf-c-placeholder, #5a697e);
}
.ylf-composer__editor textarea:not(:placeholder-shown) + .ylf-composer__hint {
  display: none;
}
.ylf-composer__send {
  display: grid;
  place-items: center;
  width: var(--ylf-touch-target, 44px);
  height: var(--ylf-touch-target, 44px);
  padding: 0;
  border: 0;
  border-radius: 50%;
  font-size: 1.375rem;
  background: var(--ylf-c-brand, #006aeb);
  color: var(--ylf-c-text-on-accent, #fff);
  cursor: pointer;
  transition: background-color var(--ylf-duration-fast, 160ms);
}
.ylf-composer__send:disabled {
  background: var(--ylf-c-surface-inset, #edf2f8);
  color: var(--ylf-c-text-3, #5a697e);
  cursor: not-allowed;
}
.ylf-composer__send:enabled:hover {
  background: var(--ylf-c-brand-hover, #0057c7);
}
.ylf-composer__send:focus-visible {
  outline: var(--ylf-ring-width, 2px) solid var(--ylf-ring-color, #006aeb);
  outline-offset: var(--ylf-ring-offset, 2px);
}
@media (forced-colors: active) {
  .ylf-composer__bar:focus-within {
    border-color: Highlight;
  }
}
@media (prefers-reduced-motion: reduce) {
  .ylf-composer__bar,
  .ylf-composer__send {
    transition: none;
  }
}
</style>
