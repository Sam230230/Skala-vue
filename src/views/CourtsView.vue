<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { calgaryCourts } from '@/data/calgaryCourts'
import { fetchCurrentWeather, isRaining } from '@/utils/weatherApi'
import { distanceKm } from '@/utils/geo'

const NEARBY_COUNT = 5

const selectedCourtId = ref(calgaryCourts[0].id)
const selectedCourt = computed(() => calgaryCourts.find((c) => c.id === selectedCourtId.value))

// 각 코트의 날씨 상태 캐시: id -> { loading, raining, description }
const weatherById = ref({})

async function loadWeatherFor(court) {
  weatherById.value[court.id] = { loading: true, raining: null, description: '' }
  try {
    const data = await fetchCurrentWeather(court.lat, court.lon)
    weatherById.value[court.id] = {
      loading: false,
      raining: isRaining(data),
      description: data.weather[0].description,
    }
  } catch (err) {
    console.error(`${court.name} 날씨 조회 실패:`, err)
    weatherById.value[court.id] = { loading: false, raining: null, description: 'No data' }
  }
}

// 선택한 코트와 가까운 순으로 정렬한 나머지 코트 중 상위 N개
const nearbyCourts = computed(() => {
  if (!selectedCourt.value) return []
  return calgaryCourts
    .filter((c) => c.id !== selectedCourtId.value)
    .map((c) => ({ ...c, distanceKm: distanceKm(selectedCourt.value.lat, selectedCourt.value.lon, c.lat, c.lon) }))
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, NEARBY_COUNT)
})

function refreshWeatherForCurrentSelection() {
  if (selectedCourt.value) loadWeatherFor(selectedCourt.value)
  nearbyCourts.value.forEach(loadWeatherFor)
}

onMounted(refreshWeatherForCurrentSelection)
watch(selectedCourtId, refreshWeatherForCurrentSelection)
</script>

<template>
  <div class="courts-view">
    <h2>Calgary Court Rain Check</h2>
    <p class="intro">
      Pick a court to see if it's raining right now, and how the {{ NEARBY_COUNT }} nearest courts look too.
      (choosing from {{ calgaryCourts.length }} courts total)
    </p>

    <el-select v-model="selectedCourtId" placeholder="Select a court" filterable class="court-select">
      <el-option v-for="c in calgaryCourts" :key="c.id" :label="c.name" :value="c.id" />
    </el-select>

    <el-card v-if="selectedCourt" class="selected-court">
      <h3>{{ selectedCourt.name }}</h3>
      <p class="address">{{ selectedCourt.address }}</p>
      <template v-if="weatherById[selectedCourt.id]?.loading">
        <p>Checking...</p>
      </template>
      <template v-else-if="weatherById[selectedCourt.id]">
        <el-alert
          :title="weatherById[selectedCourt.id].raining ? '☔ It\'s raining right now' : '☀️ No rain right now'"
          :type="weatherById[selectedCourt.id].raining ? 'warning' : 'success'"
          :closable="false"
        />
        <p class="desc">{{ weatherById[selectedCourt.id].description }}</p>
      </template>
    </el-card>

    <h3 class="nearby-title">{{ NEARBY_COUNT }} Nearest Courts</h3>
    <ul class="nearby-list">
      <li v-for="c in nearbyCourts" :key="c.id">
        <el-card shadow="never">
          <div class="nearby-row">
            <div>
              <div>{{ c.name }}</div>
              <div class="nearby-distance">{{ c.distanceKm.toFixed(1) }}km</div>
            </div>
            <el-tag v-if="weatherById[c.id]?.loading" type="info">Checking...</el-tag>
            <el-tag v-else-if="weatherById[c.id]?.raining === null" type="info">No data</el-tag>
            <el-tag v-else-if="weatherById[c.id]?.raining" type="warning">☔ Rain</el-tag>
            <el-tag v-else type="success">☀️ Clear</el-tag>
          </div>
        </el-card>
      </li>
    </ul>

    <RouterLink to="/">Back to Dashboard</RouterLink>
  </div>
</template>

<style scoped>
.courts-view {
  padding: 24px;
  max-width: 560px;
}
.intro {
  color: #666;
  margin-bottom: 16px;
}
.court-select {
  width: 100%;
  margin-bottom: 16px;
}
.selected-court {
  margin-bottom: 24px;
}
.address {
  color: #888;
  font-size: 13px;
  margin-top: -8px;
}
.desc {
  margin-top: 8px;
  color: #666;
}
.nearby-title {
  margin-bottom: 8px;
}
.nearby-list {
  list-style: none;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 24px;
}
.nearby-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.nearby-distance {
  color: #999;
  font-size: 12px;
}
</style>
