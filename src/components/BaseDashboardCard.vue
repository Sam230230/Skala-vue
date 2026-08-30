<template>
  <div class="dashboard-card">
    <section class="search-box">
      <slot name="search"></slot>
    </section>
    <section class="list-box">
      <h3>Weather by City</h3>
      <slot name="list"></slot>
    </section>
  </div>
</template>

<style scoped>
.dashboard-card {
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-width: 480px;
}
.search-box,
.list-box {
  border: 1px solid #ddd;
  border-radius: 8px;
  padding: 16px;
}
.list-box h3 {
  margin: 0 0 12px;
}
</style>
