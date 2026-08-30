<script setup>
import { computed } from 'vue'
import { useConfigStore } from '@/stores/configStore'

const configStore = useConfigStore()

// el-switch just needs to know when it changed; toggleUnit() flips celsius<->fahrenheit either way
const isFahrenheit = computed({
  get: () => configStore.unit === 'fahrenheit',
  set: () => configStore.toggleUnit(),
})
</script>

<template>
  <div class="unit-toggler">
    <span class="unit-label" :class="{ active: !isFahrenheit }">°C</span>
    <el-switch v-model="isFahrenheit" />
    <span class="unit-label" :class="{ active: isFahrenheit }">°F</span>
  </div>
</template>

<style scoped>
.unit-toggler {
  display: flex;
  align-items: center;
  gap: 8px;
}
.unit-label {
  color: rgba(255, 255, 255, 0.55);
  font-size: 13px;
  font-weight: 600;
}
.unit-label.active {
  color: var(--color-court-yellow);
}
</style>
