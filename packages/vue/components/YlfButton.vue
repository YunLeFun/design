<script lang="ts" setup>
import type { YlfAccentTone, YlfColorAppearance } from './theme'
import { computed } from 'vue'

type ButtonVariant
  = | 'primary' // 晴空蓝实色（主操作）
    | 'hero' // 首页与品牌场景的主入口
    | 'accent' // 高饱和纯色强调
    | 'aurora' // @deprecated 使用 accent；旧调用映射到纯色
    | 'secondary' // 描边
    | 'soft' // 柔色填充
    | 'ghost' // 幽灵
    | 'success'
    | 'warning'
    | 'danger'

type ButtonSize = 'sm' | 'md' | 'lg' | 'xl'

const props = withDefaults(defineProps<{
  variant?: ButtonVariant
  /** 仅 accent 变体使用，默认晴空蓝 */
  tone?: YlfAccentTone
  /** accent 与状态变体的强调程度 */
  appearance?: YlfColorAppearance
  size?: ButtonSize
  /** Square control; provide an aria-label for the icon. */
  iconOnly?: boolean
  /** 胶囊圆角，默认开启（云是软的） */
  round?: boolean
  /** 占满整行宽度 */
  block?: boolean
  disabled?: boolean
  loading?: boolean
  /** 渲染标签，如 'a' */
  tag?: string
}>(), {
  variant: 'primary',
  appearance: 'solid',
  size: 'md',
  iconOnly: false,
  round: true,
  block: false,
  disabled: false,
  loading: false,
  tag: 'button',
})

const emit = defineEmits<{ click: [e: MouseEvent] }>()

const classes = computed(() => [
  `ylf-button--${props.variant}`,
  `ylf-button--${props.size}`,
  `is-${props.appearance}`,
  {
    'is-round': props.round,
    'is-icon-only': props.iconOnly,
    'is-block': props.block,
    'is-loading': props.loading,
    'is-disabled': props.disabled,
  },
])

function onClick(e: MouseEvent) {
  if (props.disabled || props.loading) {
    e.preventDefault()
    e.stopPropagation()
    return
  }
  emit('click', e)
}
</script>

<template>
  <component
    :is="tag"
    class="ylf-button"
    :class="classes"
    :data-ylf-tone="tone"
    :type="tag === 'button' ? 'button' : undefined"
    :disabled="tag === 'button' ? disabled : undefined"
    :aria-disabled="disabled || loading ? 'true' : undefined"
    :tabindex="tag !== 'button' && disabled ? -1 : undefined"
    :aria-busy="loading || undefined"
    @click="onClick"
  >
    <span v-if="loading" class="ylf-button__spinner" aria-hidden="true" />
    <slot name="icon" />
    <span class="ylf-button__label"><slot /></span>
  </component>
</template>

<style>
.ylf-button {
  --_radius: var(--ylf-control-radius, var(--ylf-radius, 14px));
  --_fill: var(--ylf-c-brand, #006aeb);

  box-sizing: border-box;
  max-width: 100%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border: 1px solid transparent;
  border-radius: var(--_radius);
  font-family: var(--ylf-font-body, inherit);
  font-weight: 600;
  line-height: 1;
  white-space: normal;
  overflow-wrap: anywhere;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  cursor: pointer;
  user-select: none;
  text-decoration: none;
  transition:
    transform var(--ylf-duration-slow, 480ms)
      var(--ylf-ease-spring, var(--ylf-ease-standard, cubic-bezier(0.2, 0, 0, 1))),
    box-shadow var(--ylf-duration-normal, 240ms) var(--ylf-ease-standard, cubic-bezier(0.2, 0, 0, 1)),
    background var(--ylf-duration-normal, 240ms) var(--ylf-ease-standard, cubic-bezier(0.2, 0, 0, 1)),
    color var(--ylf-duration-fast, 160ms) var(--ylf-ease-standard, cubic-bezier(0.2, 0, 0, 1)),
    border-color var(--ylf-duration-fast, 160ms) var(--ylf-ease-standard, cubic-bezier(0.2, 0, 0, 1));
}

.ylf-button.is-round {
  --_radius: var(--ylf-radius-pill, 999px);
}

.ylf-button.is-block {
  display: flex;
  width: 100%;
}

.ylf-button:focus-visible {
  outline: var(--ylf-ring-width, 2px) solid var(--ylf-ring-color, var(--ylf-c-brand, #006aeb));
  outline-offset: 4px;
  box-shadow:
    0 0 0 3px var(--ylf-c-brand-soft, #f0f7ff),
    0 0 0 5px var(--ylf-ring-color, var(--ylf-c-brand, #006aeb));
}

/* --- sizes --- */
.ylf-button--sm {
  padding: 8px 18px;
  font-size: var(--ylf-control-font-size-sm, 0.8125rem);
}

.ylf-button--md {
  padding: 11px 24px;
  font-size: var(--ylf-control-font-size, 0.9375rem);
}

.ylf-button--lg {
  padding: 14px 30px;
  font-size: 17px;
}

.ylf-button--xl {
  --_min-height: var(--ylf-control-h-xl, 56px);
  min-height: var(--_min-height);
  padding: 16px 28px;
  font-size: var(--ylf-text-base, 1rem);
  line-height: 22px;
}

.ylf-button.is-icon-only {
  width: 36px;
  height: 36px;
  min-height: 36px;
  flex: none;
  padding: 0;
  font-size: 18px;
}

.ylf-button.is-icon-only.ylf-button--sm {
  width: 32px;
  height: 32px;
  min-height: 32px;
  font-size: 16px;
}

.ylf-button.is-icon-only.ylf-button--lg,
.ylf-button.is-icon-only.ylf-button--xl {
  width: var(--ylf-touch-target, 44px);
  height: var(--ylf-touch-target, 44px);
  min-height: var(--ylf-touch-target, 44px);
  font-size: 20px;
}

.ylf-button.is-icon-only:focus-visible {
  outline-offset: -2px;
  box-shadow: none;
}

/* Opt-in brand entrance; everyday primary actions keep their solid appearance. */
.ylf-button--hero {
  color: var(--ylf-hero-foreground, #fff);
  background: var(--ylf-hero-background, linear-gradient(115deg, #006aeb, #005ed6 58%, #0051bd));
  border-color: var(--ylf-hero-border, rgb(255 255 255 / 0.16));
  box-shadow: var(--ylf-hero-shadow, inset 0 1px 0 rgb(255 255 255 / 0.24), 0 12px 26px -14px rgb(0 81 189 / 0.58));
}

@media (hover: hover) and (pointer: fine) {
  .ylf-button--hero:hover:not(.is-disabled, .is-loading, :disabled) {
    background: var(--ylf-hero-background-hover, linear-gradient(115deg, #0057c7, #004db3 58%, #004199));
    box-shadow: var(
      --ylf-hero-shadow-hover,
      inset 0 1px 0 rgb(255 255 255 / 0.3),
      0 14px 30px -14px rgb(0 81 189 / 0.58)
    );
    transform: translateY(var(--ylf-hover-lift, -1px));
  }
}

.ylf-button--hero:focus-visible {
  outline: var(--ylf-ring-width, 2px) solid var(--ylf-hero-foreground, #fff);
  outline-offset: 3px;
  box-shadow: 0 0 0 5px var(--ylf-hero-end, #0051bd);
}

/* --- primary：晴空蓝实色（主操作，单色不花） --- */
.ylf-button--primary {
  color: var(--ylf-c-text-on-accent, #fff);
  background: var(--ylf-c-brand, #006aeb);
  border-color: var(--ylf-c-brand-hover, #0057c7);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.22),
    0 1px 2px color-mix(in srgb, var(--ylf-c-brand-active, #0047a6) 24%, transparent),
    0 6px 14px -6px color-mix(in srgb, var(--_fill) 42%, transparent);
}

@media (hover: hover) and (pointer: fine) {
  .ylf-button--primary:hover:not(.is-disabled, .is-loading, :disabled) {
    background: var(--ylf-c-brand-hover, #0057c7);
    border-color: var(--ylf-c-brand-active, #0047a6);
    transform: translateY(var(--ylf-hover-lift, -1px));
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.24),
      0 2px 4px color-mix(in srgb, var(--ylf-c-brand-active, #0047a6) 26%, transparent),
      0 8px 18px -6px color-mix(in srgb, var(--_fill) 38%, transparent);
  }
}

/* 强调色来自共享上下文；实色上的文字与填充色成组维护。 */
.ylf-button--accent,
.ylf-button--aurora {
  --_fill: var(--ylf-accent, var(--ylf-c-brand, #006aeb));
  --_color: var(--ylf-accent, var(--ylf-c-brand, #006aeb));
  --_soft: var(--ylf-accent-soft, var(--ylf-c-brand-soft, #f0f7ff));
  --_text: var(--ylf-accent-text, var(--ylf-c-brand, #006aeb));

  color: var(--ylf-accent-on, var(--ylf-c-text-on-accent, #fff));
  background: var(--ylf-accent, var(--ylf-c-brand, #006aeb));
  border-color: var(--ylf-accent-hover, var(--ylf-c-brand-hover, #0057c7));
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.22),
    0 1px 2px color-mix(in srgb, var(--_fill) 24%, transparent),
    0 6px 14px -6px color-mix(in srgb, var(--_fill) 34%, transparent);
}

@media (hover: hover) and (pointer: fine) {
  .ylf-button--accent:hover:not(.is-disabled, .is-loading, :disabled),
  .ylf-button--aurora:hover:not(.is-disabled, .is-loading, :disabled) {
    background: var(--ylf-accent-hover, var(--ylf-c-brand-hover, #0057c7));
    transform: translateY(var(--ylf-hover-lift, -1px));
  }
}

/* --- secondary：描边 --- */
.ylf-button--secondary {
  color: var(--ylf-c-text, #0f172a);
  background: var(--ylf-c-surface, #fff);
  border-color: var(--ylf-c-border-control, #cbd5e1);
  box-shadow: var(--ylf-shadow-control);
}

@media (hover: hover) and (pointer: fine) {
  .ylf-button--secondary:hover:not(.is-disabled, .is-loading, :disabled) {
    color: var(--ylf-c-brand, #006aeb);
    border-color: var(--ylf-c-brand, #006aeb);
    transform: translateY(var(--ylf-hover-lift, -1px));
  }
}

/* --- soft：柔色填充 --- */
.ylf-button--soft {
  color: var(--ylf-c-brand, #006aeb);
  background: var(--ylf-c-brand-soft, #f0f7ff);
  border-color: color-mix(in srgb, var(--ylf-c-brand, #006aeb) 12%, transparent);
}

@media (hover: hover) and (pointer: fine) {
  .ylf-button--soft:hover:not(.is-disabled, .is-loading, :disabled) {
    transform: translateY(var(--ylf-hover-lift, -1px));
    box-shadow: var(--ylf-shadow-sm, 0 2px 8px -2px rgba(15, 23, 42, 0.12));
  }
}

/* --- ghost：幽灵 --- */
.ylf-button--ghost {
  color: var(--ylf-c-text-2, #475569);
  background: transparent;
}

@media (hover: hover) and (pointer: fine) {
  .ylf-button--ghost:hover:not(.is-disabled, .is-loading, :disabled) {
    color: var(--ylf-c-brand, #006aeb);
    background: var(--ylf-c-brand-soft, #f0f7ff);
  }
}

.ylf-button--ghost[aria-pressed='true'] {
  color: var(--ylf-c-brand, #006aeb);
  background: var(--ylf-c-brand-soft, #f0f7ff);
}

/* --- 语义色 --- */
.ylf-button--success {
  --_color: var(--ylf-status-success, #22c55e);
  --_soft: var(--ylf-status-success-soft, var(--ylf-c-bg-soft, #f1f5f9));
  --_text: var(--ylf-status-success-text, #166534);

  color: var(--ylf-status-success-on, #052e16);
  background: var(--ylf-status-success, #22c55e);
}

.ylf-button--warning {
  --_color: var(--ylf-status-warning, #facc15);
  --_soft: var(--ylf-status-warning-soft, var(--ylf-c-bg-soft, #f1f5f9));
  --_text: var(--ylf-status-warning-text, #854d0e);

  color: var(--ylf-status-warning-on, #64380e);
  background: var(--ylf-status-warning, #facc15);
}

.ylf-button--danger {
  --_color: var(--ylf-status-danger, #dc2626);
  --_soft: var(--ylf-status-danger-soft, var(--ylf-c-bg-soft, #f1f5f9));
  --_text: var(--ylf-status-danger-text, #b91c1c);

  color: var(--ylf-status-danger-on, #fff);
  background: var(--ylf-status-danger, #dc2626);
}

@media (hover: hover) and (pointer: fine) {
  .ylf-button--success:hover:not(.is-disabled, .is-loading, :disabled) {
    background: var(--ylf-status-success-hover, #18a84e);
    transform: translateY(var(--ylf-hover-lift, -1px));
  }

  .ylf-button--warning:hover:not(.is-disabled, .is-loading, :disabled) {
    background: var(--ylf-status-warning-hover, #eab308);
    transform: translateY(var(--ylf-hover-lift, -1px));
  }

  .ylf-button--danger:hover:not(.is-disabled, .is-loading, :disabled) {
    background: var(--ylf-status-danger-hover, #b91c1c);
    transform: translateY(var(--ylf-hover-lift, -1px));
  }
}

:is(.ylf-button--accent, .ylf-button--aurora, .ylf-button--success, .ylf-button--warning, .ylf-button--danger):is(
  .is-soft,
  .is-outline
) {
  color: var(--_text);
  box-shadow: none;
}

@media (hover: hover) and (pointer: fine) {
  :is(.ylf-button--accent, .ylf-button--aurora, .ylf-button--success, .ylf-button--warning, .ylf-button--danger):is(
      .is-soft,
      .is-outline
    ):hover:not(.is-disabled, .is-loading, :disabled) {
    background: var(--_soft);
    border-color: var(--_text);
  }
}

:is(.ylf-button--accent, .ylf-button--aurora, .ylf-button--success, .ylf-button--warning, .ylf-button--danger):is(
    .is-soft,
    .is-outline
  ):focus-visible {
  outline: var(--ylf-ring-width, 2px) solid var(--ylf-ring-color, var(--ylf-c-brand, #006aeb));
  outline-offset: 3px;
}

:is(.ylf-button--accent, .ylf-button--aurora, .ylf-button--success, .ylf-button--warning, .ylf-button--danger).is-soft {
  background: var(--_soft);
}

:is(
  .ylf-button--accent,
  .ylf-button--aurora,
  .ylf-button--success,
  .ylf-button--warning,
  .ylf-button--danger
).is-outline {
  background: transparent;
  border-color: var(--_text);
}

/* --- 状态 --- */
.ylf-button:active:not(.is-disabled, .is-loading, :disabled) {
  transition-duration: var(--ylf-duration-press, 100ms);
  transform: scale(var(--ylf-press-scale, 0.98));
}

.ylf-button.is-disabled,
.ylf-button:disabled {
  opacity: var(--ylf-disabled-opacity, 0.48);
  cursor: not-allowed;
  box-shadow: none;
  transform: none !important;
}

.ylf-button.is-loading {
  cursor: progress;
}

.ylf-button__label {
  min-width: 0;
  line-height: inherit;
  box-sizing: border-box;
  max-width: 100%;
  display: inline-flex;
  align-items: center;
}

.ylf-button__spinner {
  width: 1em;
  height: 1em;
  border: 2px solid currentColor;
  border-right-color: transparent;
  border-radius: 50%;
  animation: ylf-button-spin 0.7s linear infinite;
}

@keyframes ylf-button-spin {
  to {
    transform: rotate(360deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .ylf-button {
    transition: none;
  }

  .ylf-button:is(:hover, :active):not(.is-disabled, .is-loading, :disabled) {
    transform: none;
    transition: none;
  }

  .ylf-button__spinner {
    animation: none;
  }
}

@media (pointer: coarse) {
  .ylf-button {
    min-width: var(--ylf-touch-target, 44px);
    min-height: max(var(--_min-height, 0px), var(--ylf-touch-target, 44px));
    line-height: 1.4;
  }

  .ylf-button.is-icon-only {
    min-width: var(--ylf-touch-target, 44px);
    min-height: var(--ylf-touch-target, 44px);
  }
}
</style>
