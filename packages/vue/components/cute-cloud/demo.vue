<script setup lang="ts">
import type { YlfCuteCloudMood, YlfCuteCloudShape } from '../cute-cloud'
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
  { value: 'round', label: '圆云' },
  { value: 'long', label: '长云' },
  { value: 'small', label: '小云' },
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
    <YlfSegmentedControl v-model="shape" :options="shapes" label="小云形状" />
    <div class="flex flex-wrap items-center gap-6">
      <label class="flex items-center gap-2 text-sm" :for="faceId">
        <YlfSwitch :id="faceId" v-model="face" size="sm" />
        小脸
      </label>
      <label class="flex items-center gap-2 text-sm" :for="happyId">
        <YlfSwitch :id="happyId" v-model="happy" size="sm" :disabled="!face" />
        开心
      </label>
      <label class="flex items-center gap-2 text-sm" :for="animatedId">
        <YlfSwitch :id="animatedId" v-model="animated" size="sm" :disabled="!face" />
        眨眼
      </label>
      <label class="flex items-center gap-2 text-sm" :for="lookId">
        <YlfSwitch :id="lookId" v-model="lookRight" size="sm" :disabled="!face || happy" />
        向右看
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
