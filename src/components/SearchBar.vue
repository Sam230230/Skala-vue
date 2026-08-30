<script setup>
import { Search } from '@element-plus/icons-vue'

defineProps(['searchQuery'])
const emit = defineEmits(['update-query'])

function onInput(value) {
  emit('update-query', value)
}
</script>

<template>
  <div class="search-bar">
    <el-input
      :model-value="searchQuery"
      @input="onInput"
      placeholder="Search for a city"
      :prefix-icon="Search"
      clearable
    />
    <p>Searching: {{ searchQuery }}</p>
  </div>
</template>
