<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useConfigStore } from '@/stores/configStore'
import { cities } from '@/data/cities'
import { fetchCurrentWeather, fetchAirQuality } from '@/utils/weatherApi'
import { fetchCountryInfo } from '@/utils/countryApi'

const route = useRoute()
const configStore = useConfigStore()

const city = cities.find((c) => c.id === route.params.cityId)
const cityDetail = ref(null)
const airQuality = ref(null)
const countryInfo = ref(null)
const loadError = ref(null)

onMounted(async () => {
  if (!city) return
  try {
    const data = await fetchCurrentWeather(city.lat, city.lon)
    cityDetail.value = {
      name: city.name,
      temp: Math.round(data.main.temp),
      feelsLike: Math.round(data.main.feels_like),
      status: data.weather[0].description,
      humidity: data.main.humidity,
    }
  } catch (err) {
    loadError.value = err.message
    return
  }

  // OpenWeatherMap의 다른 API로 기능 확장: 대기질(AQI)
  fetchAirQuality(city.lat, city.lon)
    .then((result) => (airQuality.value = result))
    .catch((err) => console.error('대기질 조회 실패:', err))

  // 기타 외부 API로 기능 확장: REST Countries (국기/수도)
  fetchCountryInfo(city.country)
    .then((result) => (countryInfo.value = result))
    .catch((err) => console.error('국가 정보 조회 실패:', err))
})

const displayTemp = computed(() => {
  if (!cityDetail.value) return null
  const rawTemp = cityDetail.value.temp // 원본 데이터는 항상 섭씨 숫자
  if (configStore.unit === 'fahrenheit') {
    return Math.round((rawTemp * 9) / 5 + 32)
  }
  return rawTemp
})
</script>

<template>
  <div class="detail-view">
    <el-alert v-if="!city" title="City not found." type="error" :closable="false" />
    <el-alert v-else-if="loadError" :title="`Failed to load weather: ${loadError}`" type="error" :closable="false" />
    <el-card v-else-if="cityDetail">
      <h2>{{ cityDetail.name }}</h2>
      <p>Current temp: {{ displayTemp }}{{ configStore.unitSymbol }} (feels like {{ cityDetail.feelsLike }}°C)</p>
      <p>Weather: {{ cityDetail.status }}</p>
      <p>Humidity: {{ cityDetail.humidity }}%</p>
      <p v-if="airQuality">Air Quality: {{ airQuality.label }} (AQI {{ airQuality.aqi }})</p>
      <p v-if="countryInfo">{{ countryInfo.flag }} {{ countryInfo.name.common }} · Capital: {{ countryInfo.capital?.[0] }}</p>
    </el-card>
    <p v-else>Loading...</p>
  </div>
</template>

<style scoped>
.detail-view {
  padding: 24px;
  max-width: 480px;
}
</style>
