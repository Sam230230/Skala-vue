<script setup>
import { RouterLink, RouterView } from 'vue-router'
import UnitToggler from './components/UnitToggler.vue'
</script>

<template>
  <header class="top-banner">
    <div class="brand">Court Weather</div>

    <nav>
      <RouterLink to="/">Home</RouterLink>
      <RouterLink to="/courts">Courts</RouterLink>
      <RouterLink to="/about">About</RouterLink>
      <RouterLink to="/tips">Tips</RouterLink>
    </nav>

    <UnitToggler />
  </header>

  <RouterView />
</template>

<style scoped>
.top-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  background: var(--color-wimbledon-green);
  padding: 14px 32px;
}

.brand {
  font-weight: 800;
  font-size: 1.4rem;
  color: var(--color-court-yellow);
  white-space: nowrap;
}

nav {
  display: flex;
  gap: 24px;
}

nav a {
  color: white;
  font-size: 14px;
  font-weight: 500;
  text-decoration: none;
  padding: 4px 0;
  border-bottom: 2px solid transparent;
}

nav a:hover {
  color: var(--color-court-yellow);
}

nav a.router-link-exact-active {
  color: var(--color-court-yellow);
  border-bottom-color: var(--color-court-yellow);
}
</style>
