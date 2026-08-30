import { ref, computed } from 'vue'
import { defineStore } from 'pinia'

export const useConfigStore = defineStore('config', () => {
  const unit = ref('celsius')

  const unitSymbol = computed(() => (unit.value === 'fahrenheit' ? '℉' : '℃'))
  const unitLabel = computed(() => (unit.value === 'fahrenheit' ? 'Fahrenheit' : 'Celsius'))

  function toggleUnit() {
    unit.value = unit.value === 'celsius' ? 'fahrenheit' : 'celsius'
  }

  return { unit, unitSymbol, unitLabel, toggleUnit }
})
