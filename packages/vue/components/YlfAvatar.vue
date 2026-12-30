<script lang="ts" setup>
import { AvatarFallback, AvatarImage, AvatarRoot } from 'reka-ui'

withDefaults(defineProps<{
  src?: string
  alt?: string
  /** 显式指定文字时覆盖小云。 */
  fallback?: string
  /** 传入 ylfAvatarSky(userId) 的结果，同一账号跨页保持配色。 */
  sky?: number
  size?: 'xs' | 'sm' | 'md' | 'lg'
}>(), {
  size: 'md',
  sky: 0,
  fallback: '',
  alt: '',
})
</script>

<template>
  <AvatarRoot class="ylf-avatar" :class="`ylf-avatar--${size}`" data-slot="avatar">
    <AvatarImage
      v-if="src"
      class="ylf-avatar__img"
      data-slot="avatar-image"
      referrer-policy="no-referrer"
      decoding="async"
      :src="src"
      :alt="alt"
    />
    <AvatarFallback
      class="ylf-avatar__fallback"
      data-slot="avatar-fallback"
      :data-sky="fallback ? undefined : sky"
      :role="alt || fallback ? 'img' : undefined"
      :aria-label="alt || fallback || undefined"
    >
      {{ fallback }}
    </AvatarFallback>
  </AvatarRoot>
</template>

<style>
.ylf-avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  overflow: hidden;
  border-radius: 50%;
  user-select: none;
  background: var(--ylf-c-brand-soft, #f0f7ff);
}

.ylf-avatar--xs {
  width: 22px;
  height: 22px;
  font-size: 11px;
}

.ylf-avatar--sm {
  width: 32px;
  height: 32px;
  font-size: 13px;
}

.ylf-avatar--md {
  width: 44px;
  height: 44px;
  font-size: 16px;
}

.ylf-avatar--lg {
  width: 64px;
  height: 64px;
  font-size: 22px;
}

.ylf-avatar__img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.ylf-avatar__fallback {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  font-weight: 600;
  color: var(--ylf-c-brand, #006aeb);
}

/* 官网的小云配色。使用静态样式，授权页无需开放内联样式。 */
.ylf-avatar__fallback[data-sky] {
  position: relative;
  background-image: linear-gradient(#24c6ff, #007aff);
}
.ylf-avatar__fallback[data-sky='1'] {
  background-image: linear-gradient(#ffb16a, #ef526c);
}
.ylf-avatar__fallback[data-sky='2'] {
  background-image: linear-gradient(#40dbcb, #008c9c);
}
.ylf-avatar__fallback[data-sky='3'] {
  background-image: linear-gradient(#b6a2ff, #7151de);
}
.ylf-avatar__fallback[data-sky='4'] {
  background-image: linear-gradient(#ff9dcd, #d73881);
}
.ylf-avatar__fallback[data-sky='5'] {
  background-image: linear-gradient(#88d977, #14946e);
}
.ylf-avatar__fallback[data-sky='6'] {
  background-image: linear-gradient(#7d97ff, #3833a8);
}
.ylf-avatar__fallback[data-sky='7'] {
  background-image: linear-gradient(#ffce53, #ed761a);
}

/* YunLeFun/icons assets/apps/bot/v1/bot-mark.svg (MIT)，保留镂空眼睛和底部投影。 */
.ylf-avatar__fallback[data-sky]::before,
.ylf-avatar__fallback[data-sky]::after {
  content: '';
  position: absolute;
  inset: 5.7%;
  translate: 0 -2.35%;
  mask: url('./avatar/bot-mark.svg') center / contain no-repeat;
  background: white;
}
.ylf-avatar__fallback[data-sky]::before {
  translate: 0 -0.6%;
  background: rgb(0 33 94 / 18%);
}
</style>
