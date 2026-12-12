<script lang="ts" setup>
withDefaults(defineProps<{
  /** 浮起阴影 */
  shadow?: boolean
}>(), {
  shadow: false,
})
</script>

<template>
  <nav class="ylf-bottom-menu" :class="{ 'is-shadow': shadow }">
    <slot />
  </nav>
</template>

<style>
.ylf-bottom-menu {
  display: flex;
  align-items: stretch;
  justify-content: space-around;
  gap: 4px;
  padding: 8px 6px;
  background: var(--ylf-bottom-menu-c-bg, var(--ylf-glass-chrome-bg, var(--ylf-c-surface, #fff)));
  -webkit-backdrop-filter: var(--ylf-glass-chrome-blur, none);
  backdrop-filter: var(--ylf-glass-chrome-blur, none);
  box-shadow: var(--ylf-glass-highlight, none);
  border-top: 1px solid var(--ylf-c-border, #e2e8f0);
}

.ylf-bottom-menu.is-shadow {
  box-shadow: var(--ylf-shadow, 0 10px 28px -8px rgba(15, 23, 42, 0.16));
}
</style>
