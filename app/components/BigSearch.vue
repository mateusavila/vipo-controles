<script setup lang="ts">
import type { ToggleGroupItem } from '@nuxt/ui';

defineProps<{ filtersActive?: boolean }>()
const emit = defineEmits<{ filters: [] }>()
const search = defineModel<string>({ required: true })
const template = defineModel<string>('template', { required: true })

const items = ref<ToggleGroupItem[]>([
  { value: 'brands', icon: 'i-lucide-group', 'aria-label': 'Agrupar por marca' },
  {
    value: 'grid',
    icon: 'i-lucide-layout-grid',
    'aria-label': 'Grade'
  },
  {
    value: 'carousel',
    icon: 'i-lucide-gallery-horizontal',
    'aria-label': 'Carrossel'
  },
])
</script>

<template>
  <div class="w-full flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 sm:gap-5">
    <input type="search" name="search" id="search" v-model="search" class="searchbox bg-no-repeat w-full sm:w-auto min-w-0 sm:flex-1 block bg-default border-default border-2 rounded-[8px] pl-10 pr-6 py-3 bg-position-[10px_center] bg-size-[24px_auto]" maxlength="160" aria-label="Buscar por código, marca ou modelo" placeholder="Busque por código, marca ou modelo">
    <div class="flex shrink-0 items-center justify-between gap-3">
      <UToggleGroup v-model="template" :items="items" size="xl" color="neutral" />
      <UButton type="button" class="sm:hidden" icon="i-lucide-sliders-horizontal" color="neutral"
        :variant="filtersActive ? 'solid' : 'outline'" aria-haspopup="dialog" @click="emit('filters')">Filtros</UButton>
    </div>
  </div>
</template>

<style>
.searchbox {
  background-image: url('/search.svg');
}
</style>
