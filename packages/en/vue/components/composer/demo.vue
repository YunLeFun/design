<script setup lang="ts">
import { shallowRef } from 'vue'
import YlfComposer from '../../../../vue/components/YlfComposer.vue'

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
      label="Message"
      placeholder="Write a message or paste a link"
      send-label="Send"
      sending-label="Sending"
      @submit="submit"
    />
    <div role="status" style="overflow-wrap: anywhere; white-space: pre-wrap">
      {{ message }}
    </div>
  </div>
</template>
