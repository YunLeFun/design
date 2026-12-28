<script setup lang="ts">
import { shallowRef } from 'vue'
import YlfComposer from '../YlfComposer.vue'

const draft = shallowRef('')
const message = shallowRef('')

function submit(text: string) {
  message.value = text
  draft.value = ''
}
</script>

<template>
  <div class="gap-3 grid min-w-0 w-full">
    <YlfComposer
      v-model="draft"
      label="输入消息"
      placeholder="写条消息，或粘贴一个链接"
      @submit="submit"
    />
    <div role="status" style="overflow-wrap: anywhere; white-space: pre-wrap">
      {{ message }}
    </div>
  </div>
</template>
