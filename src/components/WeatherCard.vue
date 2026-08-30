<script setup>
import { computed } from 'vue'
import { useConfigStore } from '@/stores/configStore'

const props = defineProps(['city'])
const emit = defineEmits(['select-card', 'click-detail'])

const configStore = useConfigStore()

const displayTemp = computed(() => {
  const rawTemp = props.city.temp // 원본 데이터는 항상 섭씨 숫자
  if (configStore.unit === 'fahrenheit') {
    return Math.round((rawTemp * 9) / 5 + 32)
  }
  return rawTemp
})

function handleCardClick() {
  emit('select-card', props.city)
}
function handleDetailClick() {
  emit('click-detail', props.city)
}
</script>

<template>
  <el-card class="weather-card" shadow="hover" @click="handleCardClick">
    <p>{{ city.name }} ({{ city.status }})</p>
    <p>Current temp: {{ displayTemp }}{{ configStore.unitSymbol }}</p>

    <el-tag v-if="city.temp >= 25" type="danger">🔥 Hot (≥25°)</el-tag>
    <el-tag v-else type="info">❄ Cool (&lt;25°)</el-tag>

    <el-button size="small" @click.stop="handleDetailClick">Details</el-button>
  </el-card>
</template>

<style scoped>
.weather-card {
  margin-bottom: 8px;
  cursor: pointer;
}
.weather-card .el-button {
  display: block;
  margin-top: 8px;
}
</style>
