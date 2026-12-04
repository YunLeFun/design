<script setup lang="ts">
import type { YlfCuteCloudMood, YlfCuteCloudShape } from '../../../../vue/components/cute-cloud'
import { computed, ref, useId } from 'vue'

const shape = ref<YlfCuteCloudShape>('round')
const face = ref(true)
const happy = ref(false)
const animated = ref(true)
const lookRight = ref(false)
const faceId = useId()
const happyId = useId()
const animatedId = useId()
const lookId = useId()

const shapes: { value: YlfCuteCloudShape, label: string }[] = [
  { value: 'round', label: 'Round' },
  { value: 'long', label: 'Long' },
  { value: 'small', label: 'Small' },
]

const mood = computed<YlfCuteCloudMood>(() => happy.value ? 'happy' : 'calm')
const look = computed(() => lookRight.value
  ? { x: 0.8, y: 0.4 }
  : { x: -0.6, y: 0.4 })
</script>

<template>
  <div class="flex flex-col gap-5">
    <div class="cute-cloud-demo__stage">
      <YlfCuteCloud
        :shape="shape"
        :face="face"
        :mood="mood"
        :animated="animated"
        :look="look"
        class="cute-cloud-demo__cloud"
      />
    </div>
    <YlfSegmentedControl v-model="shape" :options="shapes" label="Cute cloud shape" />
    <div class="flex flex-wrap items-center gap-6">
      <label class="flex items-center gap-2 text-sm" :for="faceId">
        <YlfSwitch :id="faceId" v-model="face" size="sm" />
        Face
      </label>
      <label class="flex items-center gap-2 text-sm" :for="happyId">
        <YlfSwitch :id="happyId" v-model="happy" size="sm" :disabled="!face" />
        Happy
      </label>
      <label class="flex items-center gap-2 text-sm" :for="animatedId">
        <YlfSwitch :id="animatedId" v-model="animated" size="sm" :disabled="!face" />
        Blink
      </label>
      <label class="flex items-center gap-2 text-sm" :for="lookId">
        <YlfSwitch :id="lookId" v-model="lookRight" size="sm" :disabled="!face || happy" />
        Look right
      </label>
    </div>
  </div>
</template>

<style scoped>
.cute-cloud-demo__stage {
  display: grid;
  place-items: center;
  height: 180px;
  border-radius: var(--ylf-radius-lg);
  background: linear-gradient(180deg, var(--ylf-c-sky), var(--ylf-cloud-haze-color));
}

.cute-cloud-demo__cloud {
  width: 140px;
}
</style>
