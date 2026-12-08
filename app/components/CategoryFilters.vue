<script setup lang="ts">
const model = defineModel<string>({ default: '' })
const options = [
  { value: '', label: 'Todos os tipos', icon: 'i-lucide-layout-grid' },
  { value: 'tv', label: 'TV', icon: 'i-lucide-tv' },
  { value: 'receptor', label: 'Receptor', icon: 'i-lucide-satellite-dish' },
  { value: 'ac', label: 'Ar Condicionado', icon: 'i-lucide-air-vent' },
  { value: 'smart_box', label: 'Smart Box', icon: 'i-lucide-box' },
]
</script>
<template><div class="my-6 flex flex-wrap gap-2" aria-label="Categorias">
<UButton block v-for="item in options" :key="item.value" :icon="item.icon" color="neutral" :variant="model === item.value ? 'solid' : 'outline'" :aria-pressed="model === item.value" @click="model = item.value">{{ item.label }}</UButton>
</div></template>
