<template>
  <div class="tips">
    <h1>Weather Tips</h1>
    <ul>
      <li>At 25°C or above, a card shows the 🔥 Hot tag.</li>
      <li>Search by city name to narrow down the list.</li>
      <li>Click a card to show the selected city in the status bar.</li>
      <li>Click Details to go to that city's detail page.</li>
    </ul>
    <RouterLink to="/">Back to Dashboard</RouterLink>
  </div>
</template>

<style scoped>
.tips {
  padding: 24px;
}
</style>
