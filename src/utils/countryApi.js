import { publicClient } from './http'

// 기타 외부 API: REST Countries (무료, API 키 불필요) - https://restcountries.com
// /alpha/{code} 는 배열을 돌려주므로 첫 번째 항목으로 정규화해서 반환한다.
export async function fetchCountryInfo(countryCode) {
  const data = await publicClient.get(`https://restcountries.com/v3.1/alpha/${countryCode}`, {
    params: { fields: 'name,capital,flag' },
  })
  return Array.isArray(data) ? data[0] : data
}
