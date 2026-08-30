import { owmClient } from './http'

export async function fetchCurrentWeather(lat, lon) {
  // axios 인스턴스가 appid를 자동으로 붙여준다 (http.js 참고)
  return owmClient.get('/weather', {
    params: { lat, lon, units: 'metric', lang: 'en' },
  })
}

// weather main 코드가 비/이슬비/뇌우 계열이면 "비 오는 중"으로 판단
const RAIN_MAIN_TYPES = ['Rain', 'Drizzle', 'Thunderstorm']

export function isRaining(weatherData) {
  return RAIN_MAIN_TYPES.includes(weatherData.weather?.[0]?.main)
}

const AQI_LABELS = { 1: 'Good', 2: 'Fair', 3: 'Moderate', 4: 'Poor', 5: 'Very Poor' }

export async function fetchAirQuality(lat, lon) {
  const data = await owmClient.get('/air_pollution', { params: { lat, lon } })
  const aqi = data.list[0].main.aqi
  return { aqi, label: AQI_LABELS[aqi] ?? 'Unknown' }
}
