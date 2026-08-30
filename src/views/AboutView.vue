<template>
  <div class="about">
    <h1>About This App</h1>
    <p>A weather app where you can search for cities and click a card for details.</p>
    <p>Use the switch at the top to change between Celsius and Fahrenheit.</p>
    <RouterLink to="/">Back to Dashboard</RouterLink>
  </div>
</template>

<style scoped>
.about {
  padding: 24px 32px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
</style>
