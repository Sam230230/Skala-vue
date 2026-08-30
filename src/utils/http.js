import axios from 'axios'

// OpenWeatherMap 전용 axios 인스턴스
// - baseURL / 공통 파라미터(appid, units, lang)를 한 곳에서 관리
// - 인터셉터로 에러 메시지를 앱 전체에서 동일한 형태로 가공
export const owmClient = axios.create({
  baseURL: 'https://api.openweathermap.org/data/2.5',
  timeout: 8000,
  params: {
    appid: import.meta.env.VITE_OWM_API_KEY,
  },
})

// 응답 인터셉터: 성공 시 body만 반환, 실패 시 읽기 쉬운 Error로 변환
owmClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const status = error.response?.status
    const reason = error.response?.data?.message ?? error.message
    return Promise.reject(new Error(`OpenWeatherMap request failed${status ? ` (${status})` : ''}: ${reason}`))
  },
)

// 키가 필요 없는 일반 외부 API용 기본 인스턴스
export const publicClient = axios.create({ timeout: 8000 })

publicClient.interceptors.response.use(
  (response) => response.data,
  (error) => Promise.reject(new Error(error.message)),
)
