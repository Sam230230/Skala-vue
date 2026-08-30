<script setup>
import { ref, computed, watch, watchEffect, reactive, onMounted } from 'vue'
import BaseDashboardCard from '../components/BaseDashboardCard.vue'
import SearchBar from '../components/SearchBar.vue'
import WeatherCard from '../components/WeatherCard.vue'
import HelloWorld from '../components/HelloWorld.vue'
import { cities } from '@/data/cities'
import { fetchCurrentWeather } from '@/utils/weatherApi'

const weatherList = ref(cities.map((c) => ({ ...c, temp: null, status: 'Loading...' })))

onMounted(() => {
  weatherList.value.forEach(async (city) => {
    try {
      const data = await fetchCurrentWeather(city.lat, city.lon)
      city.temp = Math.round(data.main.temp)
      city.status = data.weather[0].description
    } catch (err) {
      console.error(`${city.name} 날씨 조회 실패:`, err)
      city.status = 'Unable to load weather.'
    }
  })
})

const selectedCityInfo = ref(null)
const searchText = ref('')

const statusMessage = computed(() =>
  selectedCityInfo.value ? `${selectedCityInfo.value.name} selected.` : ''
)
const filteredList = computed(() =>
  weatherList.value.filter((w) => w.name.includes(searchText.value)),
)
const hotCityCount = computed(() => weatherList.value.filter((w) => w.temp >= 25).length)

watch(selectedCityInfo, (newVal) => {
  console.log('선택된 도시 변경:', newVal)
})

watch([searchText, statusMessage], ([newSearch, newStatus]) => {
  console.log('search or status changed', { newSearch, newStatus })
})

watch(
  weatherList,
  (newList) => {
    console.log('weatherList가 변경되었습니다.', newList)
  },
  { deep: true },
)

const filterSettings = reactive({ keyword: '', minTemp: 0 })
watch(filterSettings, (newVal) => {
  console.log('filter settings changed', newVal)
})

watchEffect(() => {
  document.title = `Court Weather - ${filteredList.value.length} shown`
})

watchEffect(() => {
  console.log('검색어:', searchText.value)
})

function onUpdateQuery(value) {
  searchText.value = value
}

function onCardSelect(city) {
  selectedCityInfo.value = city
}

import { useRouter } from 'vue-router'
const router = useRouter()

function onDetailClick(city) {
  router.push('/weather/' + city.id)
}



function randomizeWeather() {
  weatherList.value[0].temp = Math.floor(Math.random() * 15) + 20
}
</script>

<template>
  <div class="weather-parent">
    <HelloWorld msg="Court Weather" />

    <el-alert v-if="statusMessage" :title="statusMessage" type="success" :closable="false" />

    <BaseDashboardCard>
      <template #search>
        <SearchBar :search-query="searchText" @update-query="onUpdateQuery" />
      </template>
      <template #list>
        <WeatherCard
          v-for="city in filteredList"
          :key="city.id"
          :city="city"
          @select-card="onCardSelect"
          @click-detail="onDetailClick"
        />
        <el-empty v-if="filteredList.length === 0" description="No cities match your search." />
      </template>
    </BaseDashboardCard>

    <p>Cities ≥25°: {{ hotCityCount }}</p>
    <el-button @click="randomizeWeather">Randomize Seoul Temp</el-button>
  </div>
</template>

