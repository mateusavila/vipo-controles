<script setup lang="ts">
defineProps<{
  noMargin?: boolean
  catalog?: boolean
}>()

defineEmits<{ showcase: [] }>()
</script>

<template>
  <header v-if="catalog" class="bg-white text-slate-900 lg:px-6 px-4 py-4 border-b-4 border-b-slate-200">
    <div class="mx-auto flex max-w-7xl items-center justify-between gap-3">
      <div class="flex min-w-0 items-center gap-3 sm:gap-5">
        <img src="/logo-vipo.webp" alt="Vipo Eletrônicos" width="480" height="213" loading="eager" class="h-auto w-16 shrink-0 sm:w-20">
        <p class="text-sm font-medium sm:text-base">Catálogo de Controles</p>
      </div>
      <div class="flex shrink-0 items-center gap-2">
        <ThemeToggle />
        <UButton type="button" icon="i-lucide-presentation" color="neutral" variant="outline"
          aria-haspopup="dialog" aria-label="Abrir mostruário" @click="$emit('showcase')">
          <span class="hidden sm:inline">Mostruário</span>
        </UButton>
      </div>
    </div>
  </header>
  <header v-else class="relative flex flex-wrap items-center content-center justify-between w-full h-20 bg-[#301e10] lg:px-10 sx:px-4 px-2.5" :class="[noMargin ? 'mb-0' : 'mb-10']">
    <slot />
  </header>
</template>
