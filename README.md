# Court Weather (Skala-vue)

SKALA Full-Stack Engineering / Frontend framework: Vue.js 실습 과제 저장소.

도시별 날씨 조회 실습에서 시작해, 캘거리시 공공 테니스 코트 57곳의 현재 강수 여부를
확인하는 SPA로 확장했다.

- Live Demo: https://skala-vue-snowy-five.vercel.app/
- Repository: https://github.com/Sam230230/Skala-vue

## 만들게 된 배경

캘거리에서 학교를 다니던 시기에 테니스를 쳤다. 캘거리는 여름철 국지성 호우가
잦은 지역이다. 비구름이 도시 전체를 덮지 않고 특정 구역에만 머무는 경우가 많아,
한 코트에 비가 내리는 동안 몇 km 떨어진 코트는 비가 오지 않는 상황이 반복됐다.

당시 확인 방법은 두 가지였다. 하나는 일반 날씨 앱을 보는 것인데, 도시 단위 예보만
제공하므로 "캘거리에 비"라는 정보로는 어느 코트로 가야 할지 판단할 수 없었다.
다른 하나는 코트에 직접 가 보는 것인데, 도착해서 비가 오면 다음 코트까지 이동해야
했고 그 사이에 강수 구역이 바뀌기도 했다.

이 앱은 그 판단 과정을 대신한다.

1. 코트를 도시가 아닌 **개별 좌표 단위**로 다룬다. 캘거리시가 공개한 공공 코트 57곳의
   주소를 수집하고 좌표로 변환해 `src/data/calgaryCourts.js` 에 저장했다.
2. 코트를 선택하면 해당 좌표의 현재 날씨를 조회해 강수 여부를 판정한다.
   OpenWeatherMap 응답의 `weather[0].main` 이 `Rain` / `Drizzle` / `Thunderstorm` 중
   하나면 강수로 처리한다 (`src/utils/weatherApi.js` 의 `isRaining`).
3. 선택한 코트에 비가 올 때 대안을 제시하기 위해, Haversine 공식으로 나머지 56곳과의
   거리를 계산해 가까운 순서로 5곳을 함께 조회한다 (`src/utils/geo.js`).

`/courts` 화면 하나에서 "지금 여기 비가 오는지"와 "그러면 어디로 갈지"를 함께
확인하는 것이 이 앱의 목적이다. Home / Detail 화면의 도시 단위 조회는 실습 단원의
기본 요구사항을 충족하면서 코트 기능의 기반이 되는 부분이다.

## 화면 구성

| 경로 | 화면 | 기능 |
|---|---|---|
| `/` | Home | 6개 도시 현재 기온/날씨 카드, 도시명 검색, 25℃ 이상 도시 수 집계 |
| `/weather/:cityId` | Detail | 체감온도, 습도, 대기질(AQI), 국기/수도 |
| `/courts` | Courts | 코트 57곳 중 선택한 코트의 강수 여부 + 인접 코트 5곳 거리순 표시 |
| `/tips` | Tips | 사용법 |
| `/about` | About | 앱 설명 |
| `/:pathMatch(.*)*` | NotFound | 404 처리 |

## 기술 스택

Vue 3 (Composition API, `<script setup>`) / Vite 8 / Vue Router 5 / Pinia 3 /
Axios / Element Plus 2 / ESLint 10 + oxlint + Prettier / Vercel

외부 API: OpenWeatherMap `/weather`, `/air_pollution` (키 필요), REST Countries `/v3.1/alpha` (키 불필요)

## 실행 방법

```sh
npm install

cp .env.example .env      # VITE_OWM_API_KEY 에 본인 키 입력
                          # 키 발급: https://openweathermap.org/api

npm run dev               # 개발 서버
npm run build             # 프로덕션 빌드
npm run lint              # 린트
```

`.env` 는 `.gitignore` 에 포함되어 커밋되지 않는다. 배포 빌드에서는 Vercel 프로젝트의
Environment Variables 에 등록한 `VITE_OWM_API_KEY` 가 주입된다.

---

# 단원별 실습 기록

각 단원에서 기본 예제 대비 변경한 내용, 구현 방법, 발생한 문제와 처리 과정.

## 1. Modern JavaScript

**커스터마이징** — 스프레드, 옵셔널 체이닝, 널 병합, async/await 적용. Haversine 거리 계산 함수 직접 작성.

**구현 방법**
- `cities.map((c) => ({ ...c, temp: null, status: 'Loading...' }))` 로 원본 배열을 복제하며 상태 필드 추가 (`HomeView.vue`)
- `src/utils/geo.js` 에 두 좌표 간 거리 함수 작성. 지수 연산자 `**` 사용
- API 호출부는 `async/await` + `try/catch` 로 작성

**발생한 문제 1** — 도시 목록에 `temp` 를 넣을 때 `cities` 배열 요소를 직접 수정하면 상수로 export 한 원본 데이터가 변경된다.
→ 대입(`=`) 대신 스프레드로 새 객체를 만들어 원본과 참조를 분리했다.

**발생한 문제 2** — OpenWeatherMap 응답에서 `weather` 배열이 비어 오는 경우 `weatherData.weather[0].main` 에서 TypeError 발생.
→ `weatherData.weather?.[0]?.main` 으로 옵셔널 체이닝 적용. AQI 라벨도 `AQI_LABELS[aqi] ?? 'Unknown'` 으로 기본값 처리.

## 2. Getting Started with Vue.js

**커스터마이징** — `@` → `src` 경로 alias 설정, Vue 기본 테마를 코트 색상 테마로 교체.

**구현 방법**
- `vite.config.js` 의 `resolve.alias` 와 `jsconfig.json` 에 `@` 경로 등록
- `src/assets/base.css` 에 `--color-wimbledon-green`, `--color-court-yellow` CSS 변수 정의 후 배경/텍스트 변수에 연결

**발생한 문제 1** — `views/` 와 `components/` 깊이가 달라 `../../utils/...` 형태의 상대 경로가 파일마다 달라졌다.
→ alias 를 설정해 `@/utils/weatherApi` 로 통일했다. alias 는 Vite와 에디터가 각각 해석하므로 `vite.config.js` 와 `jsconfig.json` 양쪽에 등록해야 자동완성이 동작한다.

**발생한 문제 2** — 브라우저 탭 제목이 스캐폴딩 기본값 `Vite App` 으로 남아 있었다.
→ `index.html` 의 `<title>` 을 `Court Weather` 로, `<html lang="">` 을 `lang="en"` 으로 수정했다.

## 3. Vue Syntax

**커스터마이징** — 로딩/에러/정상 3단계 분기, 기온 기준 태그 조건부 렌더링, 이벤트 수식어 사용.

**구현 방법**
- `v-if` / `v-else-if` / `v-else` 로 `!city` → `loadError` → `cityDetail` 순서 분기 (`DetailView.vue`)
- `v-for` + `:key="city.id"` 로 카드와 코트 목록 렌더링
- 25℃ 기준으로 `el-tag` 를 `v-if` / `v-else` 로 교체
- `:class="{ active: isFahrenheit }"` 로 동적 클래스 바인딩

**발생한 문제 1** — 카드 안의 Details 버튼을 누르면 버튼 핸들러와 카드 클릭 핸들러가 함께 실행되어, 도시 선택과 라우팅이 동시에 일어났다.
→ 버튼에 `@click.stop` 을 붙여 이벤트 전파를 차단했다.

**발생한 문제 2** — 검색 결과가 0건일 때 목록 영역이 비어 상태를 알 수 없었다.
→ `v-if="filteredList.length === 0"` 조건으로 `el-empty` 를 출력하도록 했다.

## 4. Composition API

**커스터마이징** — `watch` 를 단일 소스, 다중 소스, 깊은 감시 3가지 형태로 사용. `watchEffect` 로 문서 제목 갱신. `computed` 를 getter/setter 형태로 사용.

**구현 방법**
- `watch(selectedCityInfo, ...)` / `watch([searchText, statusMessage], ...)` / `watch(weatherList, ..., { deep: true })`
- `watchEffect` 안에서 `document.title` 을 필터 결과 개수로 갱신
- `onMounted` 에서 초기 API 호출

**발생한 문제 1** — `watch(weatherList, ...)` 가 동작하지 않았다. `weatherList` 는 `ref` 배열이고, API 응답으로 배열 요소 객체의 `temp` 속성만 바꾸면 배열 참조 자체는 그대로여서 콜백이 실행되지 않는다.
→ `{ deep: true }` 옵션을 추가해 내부 속성 변경까지 감지하도록 했다.

**발생한 문제 2** — `el-switch` 의 `v-model` 을 Pinia state 에 직접 연결하면 컴포넌트가 store 상태를 직접 변경하게 되어 action 을 거치지 않는다.
→ `computed` 에 `get` / `set` 을 정의해, `set` 에서 `configStore.toggleUnit()` 을 호출하도록 했다 (`UnitToggler.vue`).

## 5. Vue Components

**커스터마이징** — `WeatherCard`, `SearchBar`, `UnitToggler`, `BaseDashboardCard` 로 분리. named slot 레이아웃 컴포넌트 작성.

**구현 방법**
- `BaseDashboardCard.vue` 에 `<slot name="search">` 와 `<slot name="list">` 정의, 부모에서 `<template #search>` / `<template #list>` 로 주입
- `SearchBar` → `emit('update-query', value)` 로 검색어를 부모에 전달
- `WeatherCard` → `select-card`, `click-detail` 이벤트를 분리해 발행

**발생한 문제 1** — `SearchBar` 에서 `v-model="searchQuery"` 로 prop 을 직접 바인딩하자 prop 변경 경고가 발생했다. prop 은 부모 소유이므로 자식에서 수정할 수 없다.
→ `:model-value="searchQuery"` 로 값을 내려받고, `@input` 에서 `emit('update-query', value)` 로 올려보내 단방향 흐름을 유지했다.

**발생한 문제 2** — 카드 클릭 하나로 선택과 상세 이동을 모두 처리하니 목록에서 도시 정보만 확인할 수 없었다.
→ 이벤트를 `select-card`(카드 영역)와 `click-detail`(버튼) 두 개로 분리했다.

## 6. Vue Router

**커스터마이징** — history 모드, 동적 세그먼트, lazy loading, 404 catch-all, 현재 메뉴 표시.

**구현 방법**
- `/weather/:cityId` 라우트에서 `useRoute().params.cityId` 로 도시 조회
- Details 버튼은 `useRouter().push('/weather/' + city.id)` 로 이동
- 모든 뷰를 `component: () => import('../views/...')` 형태로 등록해 라우트 단위 코드 스플리팅
- `/:pathMatch(.*)*` 로 미정의 경로를 `NotFoundView` 에 연결
- `nav a.router-link-exact-active` 선택자로 현재 메뉴에 밑줄 표시

**발생한 문제 1** — 주소창에 `/weather/tokyo` 처럼 목록에 없는 `cityId` 를 입력하면 `cities.find(...)` 결과가 `undefined` 가 되어 렌더링 중 에러가 발생했다.
→ `v-if="!city"` 분기를 추가해 `City not found.` 를 출력하도록 했다.

**발생한 문제 2** — history 모드는 정적 호스팅에서 `/courts` 를 직접 열거나 새로고침하면 서버에 해당 경로 파일이 없어 404 를 반환한다.
→ 배포 단계에서 `dist/index.html` 을 `dist/404.html` 로 복사해, 존재하지 않는 경로 요청에도 SPA 진입점이 응답하도록 처리했다. 최종적으로는 Vercel 의 rewrites 로 대체했다 (10단원 참고).

## 7. Pinia

**커스터마이징** — Setup Store 방식으로 온도 단위 전역 상태 관리. 헤더 토글 하나로 목록과 상세 화면 표기를 동시 변경.

**구현 방법**
- `defineStore('config', () => {...})` 형태로 작성
- state `unit`, getter `unitSymbol` / `unitLabel`, action `toggleUnit` 구성
- `App.vue`(토글), `WeatherCard.vue`(목록), `DetailView.vue`(상세)에서 동일 store 참조

**발생한 문제 1** — 처음에는 단위 상태를 각 컴포넌트의 `ref` 로 두었다. 헤더에서 화씨로 바꿔도 상세 화면은 섭씨로 남았고, 라우팅 후 값이 초기화됐다.
→ 상태를 Pinia store 로 옮겨 컴포넌트 간 공유하도록 했다.

**발생한 문제 2** — `toggleUnit()` 에서 `temp` 값 자체를 화씨로 변환해 저장하자, 토글을 두 번 이상 누를 때 변환이 누적되어 값이 어긋났다.
→ 원본 `temp` 는 섭씨 숫자로 유지하고, 표시 시점에 `computed` 로만 변환하도록 구조를 변경했다.

## 8. Axios

**커스터마이징** — `fetch` 로 작성했던 API 호출부를 Axios 로 리팩터링. 인스턴스 2종과 응답 인터셉터 도입.

**구현 방법** (`src/utils/http.js`)
- `owmClient`: `baseURL`, `timeout`, 공통 params(`appid`) 를 인스턴스에 정의
- `publicClient`: 인증이 없는 외부 API 용
- 응답 인터셉터에서 성공 시 `response.data` 반환, 실패 시 상태코드와 서버 메시지를 합친 Error 로 변환
- 호출부는 엔드포인트와 params 만 전달: `owmClient.get('/weather', { params: { lat, lon, units: 'metric' } })`

**발생한 문제 1** — `fetch` 는 401/404 응답에서도 reject 하지 않아 함수마다 `if (!res.ok) throw ...` 와 `res.json()` 을 반복 작성해야 했다. API 를 3개로 늘리면서 중복이 커졌다.
→ Axios 응답 인터셉터로 에러 변환과 `data` 추출을 한 곳에 모았다. 호출부에서 `.json()` 호출과 상태 검사가 사라졌다.

**발생한 문제 2** — 상세 화면의 국가 정보가 표시되지 않고 `Cannot read properties of undefined (reading 'common')` 이 발생했다. REST Countries 의 `/v3.1/alpha/{code}` 는 객체가 아니라 요소 1개짜리 배열을 반환한다.
→ `Array.isArray(data) ? data[0] : data` 로 정규화한 뒤 반환하도록 수정했다.

## 9. UI Libraries

**커스터마이징** — Element Plus 전역 등록. 코트 57개 선택을 위한 검색형 select, 아이콘, 빈 상태 컴포넌트 적용.

**구현 방법**
- `main.js` 에서 `app.use(ElementPlus)` 와 `import 'element-plus/dist/index.css'`
- 사용 컴포넌트: `el-card`, `el-button`, `el-tag`, `el-input`, `el-switch`, `el-select` / `el-option`, `el-alert`, `el-empty`
- `@element-plus/icons-vue` 의 `Search` 를 `el-input` 의 `:prefix-icon` 으로 전달

**발생한 문제 1** — 컴포넌트를 등록했는데 버튼과 카드가 스타일 없이 렌더링됐다. 플러그인 등록만으로는 CSS 가 포함되지 않는다.
→ `main.js` 상단에 `import 'element-plus/dist/index.css'` 를 추가했다.

**발생한 문제 2** — `el-select` 에 코트 57개를 넣으니 목록에서 스크롤로 찾아야 했다.
→ `filterable` 속성을 추가해 코트명을 입력해 좁힐 수 있도록 했다.

## 10. Vite Build & Deployment

**커스터마이징** — Vercel 과 GitHub 저장소를 연결해 push 시 자동 빌드/배포. API 키는 Vercel 환경 변수로 주입. SPA 라우팅을 위한 rewrites 설정.

**구현 방법**
- Vercel 에서 GitHub 저장소를 import. Framework Preset `Vue.js`, Build Command `npm run build`, Output Directory `dist` 로 배포
- Settings > Environment Variables 에 `VITE_OWM_API_KEY` 등록 (Production / Preview / Development)
- `vercel.json` 에 rewrites 규칙 추가

```json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

**발생한 문제 1** — 처음에는 GitHub Pages 로 배포했다. Pages 는 `https://<user>.github.io/<repo>/`
하위 경로로 서빙하므로 `base` 가 `/` 이면 빌드 결과의 asset 경로가 도메인 루트를 가리켜
화면이 비어 보인다. `base` 를 `/Skala-vue/` 로 고정하면 로컬 `npm run dev` 경로가 어긋난다.
→ `process.env.GITHUB_ACTIONS` 로 환경을 분기해 처리했다. 이후 Vercel 로 전환하면서
도메인 루트로 서빙되어 base 분기가 불필요해졌고, `base = '/'` 로 정리했다.

**발생한 문제 2** — 위 base 분기 코드 때문에 `npm run lint` 에서 `vite.config.js` 의
`'process' is not defined (no-undef)` 가 발생했다. ESLint flat config 에 브라우저 전역만
등록되어 있었다.
→ `eslint.config.js` 에 `files: ['vite.config.js', 'eslint.config.js']` 와 `globals.node` 를
적용하는 블록을 추가했다.

**발생한 문제 3** — `.env` 는 커밋하지 않으므로 배포 빌드에서 `import.meta.env.VITE_OWM_API_KEY`
가 `undefined` 가 되어 API 가 401 을 반환한다.
→ Vercel 프로젝트의 Environment Variables 에 `VITE_OWM_API_KEY` 를 등록했다.
Vite 는 빌드 시점에 `VITE_` 접두사 변수만 클라이언트 번들에 주입하므로 이름을 유지해야 한다.

**발생한 문제 4** — history 모드 SPA 는 `/courts` 를 직접 열거나 새로고침할 때 해당 경로의
정적 파일이 없어 404 가 반환된다.
→ `vercel.json` 에 모든 경로를 `/index.html` 로 rewrite 하는 규칙을 추가했다. rewrites 는
정적 파일 매칭에 실패한 요청에만 적용되므로 asset 요청에는 영향이 없다.

**발생한 문제 5** — 프로젝트 이름을 `skala-vue` 로 지정했으나 `skala-vue.vercel.app` 은 이미
다른 사용자가 선점한 도메인이었다. 해당 주소로 접속하면 다른 프로젝트가 열린다.
→ Vercel 이 자동 할당한 `skala-vue-snowy-five.vercel.app` 을 배포 주소로 사용한다.

**배포 후 확인** — `/courts` 직접 접근(rewrite 동작), 도시 목록 및 코트 강수 조회(API 키 주입),
상세 페이지 AQI 표시를 확인했다. REST Countries 는 조회 시점에 503 을 반환했는데,
`try/catch` 로 처리되어 국가 정보 줄만 렌더링되지 않고 나머지 화면은 정상 동작했다.

---

## 프로젝트 구조

```
src/
├── App.vue                     # 헤더(네비 + 단위 토글) + RouterView
├── main.js                     # createApp, Pinia, Router, Element Plus 등록
├── assets/base.css             # 코트 테마 CSS 변수
├── components/
│   ├── BaseDashboardCard.vue   # named slot 레이아웃
│   ├── SearchBar.vue           # props ↓ / emit ↑
│   ├── WeatherCard.vue         # 카드 + 단위 변환 + 이벤트 발행
│   ├── UnitToggler.vue         # ℃/℉ 토글 (Pinia 연동)
│   └── HelloWorld.vue
├── data/
│   ├── cities.js               # 도시 6곳 좌표
│   └── calgaryCourts.js        # 코트 57곳 (주소 + 좌표)
├── router/index.js             # 라우트 정의
├── stores/configStore.js       # Pinia: 온도 단위
├── utils/
│   ├── http.js                 # axios 인스턴스 + 인터셉터
│   ├── weatherApi.js           # 날씨 / 대기질
│   ├── countryApi.js           # REST Countries
│   └── geo.js                  # Haversine 거리 계산
└── views/                      # Home / Detail / Courts / Tips / About / NotFound
```

## 참고

- 코트 주소 출처: [City of Calgary](https://www.calgary.ca/bookings/tennis-courts.html).
  좌표는 Nominatim(OpenStreetMap) 지오코딩 결과.
- 클라이언트 사이드 SPA 이므로 빌드 결과물에 API 키가 포함된다. 실제 서비스에서는
  백엔드 프록시를 두거나 키에 도메인/사용량 제한을 적용해야 한다.
