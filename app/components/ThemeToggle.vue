<script setup lang="ts">
const colorMode = useColorMode()
</script>

<template>
  <ClientOnly>
    <UButton
      type="button"
      color="neutral"
      variant="outline"
      :icon="colorMode.value === 'dark' ? 'i-lucide-sun' : 'i-lucide-moon'"
      :aria-label="colorMode.value === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro'"
      @click="colorMode.preference = colorMode.value === 'dark' ? 'light' : 'dark'"
    />
    <template #fallback>
      <span class="inline-block size-8" />
    </template>
  </ClientOnly>
</template>
