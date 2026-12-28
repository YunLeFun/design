<script setup lang="ts">
import { useTemplateRef } from 'vue'
import { useNavigationIndicator } from './navigation-indicator'

const props = withDefaults(defineProps<{
  /** Accessible name; distinguish multiple navigation landmarks on one page. */
  label: string
  /** A compact group for primary navigation, or the original link underline. */
  appearance?: 'underline' | 'pill'
  orientation?: 'horizontal' | 'vertical'
  /** Move the shared underline between current links in horizontal navigation. */
  animated?: boolean
}>(), {
  orientation: 'horizontal',
  appearance: 'underline',
  animated: true,
})

const root = useTemplateRef<HTMLElement>('root')
const indicator = useNavigationIndicator(root, {
  links: element => Array.from(element.querySelectorAll<HTMLElement>('.ylf-navigation-link'))
    .filter(link => link.closest('.ylf-navigation') === element),
  active: link => link.hasAttribute('data-active'),
  attributes: ['data-active'],
  enabled: () => props.animated && props.appearance === 'underline' && props.orientation === 'horizontal',
})
</script>

<template>
  <nav ref="root" class="ylf-navigation" :aria-label="label" :data-orientation="orientation" :data-appearance="appearance" :data-indicator="indicator ? '' : undefined">
    <slot />
    <span
      v-if="indicator && appearance === 'underline'"
      class="ylf-navigation__indicator"
      aria-hidden="true"
      :style="{ transform: `translate(${indicator.x}px, ${indicator.y}px)` }"
    />
  </nav>
</template>

<style scoped>
.ylf-navigation {
  --_ylf-nav-justify: center;
  --_ylf-nav-active-bg: transparent;
  --_ylf-nav-indicator: block;

  position: relative;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--ylf-space-2, 8px);
  min-width: 0;
}

.ylf-navigation[data-indicator] {
  --_ylf-nav-indicator: none;
}

.ylf-navigation__indicator {
  position: absolute;
  top: 0;
  left: 0;
  width: 16px;
  height: 2px;
  border-radius: var(--ylf-radius-pill, 999px);
  background: var(--ylf-c-brand, #006aeb);
  pointer-events: none;
  transition: transform var(--ylf-duration-normal, 240ms) var(--ylf-ease-standard, cubic-bezier(0.2, 0, 0, 1));
}

.ylf-navigation[data-orientation='vertical'] {
  --_ylf-nav-justify: flex-start;
  --_ylf-nav-active-bg: var(--ylf-c-brand-soft, #f0f7ff);
  --_ylf-nav-indicator: none;

  flex-direction: column;
  flex-wrap: nowrap;
  align-items: stretch;
  gap: var(--ylf-space-1, 4px);
}

.ylf-navigation[data-appearance='pill'][data-orientation='horizontal'] {
  --_ylf-nav-indicator: none;
  --_ylf-nav-active-bg: var(--ylf-c-surface, #fff);
  --_ylf-nav-active-shadow: var(--ylf-shadow-control, none);
  --_ylf-nav-active-weight: 600;
  --_ylf-nav-radius: var(--ylf-radius-pill, 999px);
  --_ylf-nav-height: 36px;
  --_ylf-nav-padding-block: var(--ylf-space-1, 4px);
  --_ylf-nav-gap: var(--ylf-space-1_5, 6px);

  box-sizing: border-box;
  gap: var(--ylf-space-1, 4px);
  padding: var(--ylf-space-1, 4px);
  background: var(--ylf-c-surface-inset, #edf2f8);
  border-radius: var(--_ylf-nav-radius);
}

@media (pointer: coarse) {
  .ylf-navigation[data-appearance='pill'][data-orientation='horizontal'] {
    --_ylf-nav-height: var(--ylf-touch-target, 44px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .ylf-navigation__indicator {
    transition: none;
  }
}
</style>
