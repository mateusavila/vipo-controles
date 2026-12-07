<script setup lang="ts">
const expanded = defineModel<boolean>()
</script>

<template>
  <div class="mx-auto mt-4 flex max-w-7xl justify-end gap-2 flex-col">
    <UButton color="neutral" block :variant="!expanded ? 'solid' : 'outline'" icon="i-lucide-list" @click="expanded = false">Formato Condensado</UButton>
    <UButton color="neutral" block :variant="expanded ? 'solid' : 'outline'" icon="i-lucide-panel-top" @click="expanded = true">Formato Expandido</UButton>
  </div>
</template>
