<script setup lang="ts">
const props = defineProps<{ search: string; brandId?: string; category: string; expanded?: boolean }>()
const visibleCount = ref(2)
const more = useTemplateRef<HTMLElement>('more')
let observer: IntersectionObserver | undefined
onMounted(() => {
  observer = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) visibleCount.value += 2
  }, { rootMargin: '200px' })
  if (more.value) observer.observe(more.value)
})
watch(more, (value, old) => { if (old) observer?.unobserve(old); if (value) observer?.observe(value) })
watch(() => [props.search, props.brandId, props.category], () => { visibleCount.value = 2 })
onBeforeUnmount(() => observer?.disconnect())
const query = computed(() => ({ q: props.search || undefined, brandId: props.brandId, category: props.category || undefined }))
const { data: groups, status, error, refresh } = await useFetch('/api/control-groups', { query })
</script>
<template>
  <div class="mt-6 space-y-8">
    <USkeleton v-if="status === 'pending'" class="h-60" />
    <div v-else-if="error"><UAlert title="Não foi possível carregar as marcas." color="error" /><UButton @click="() => refresh()">Tentar novamente</UButton></div>
    <template v-else>
      <BrandControlGroup v-for="group in groups?.slice(0, visibleCount)" :key="`${group.id}:${search}:${category}`" :group="group" :search="search" :category="category" :expanded="expanded" />
      <div v-if="groups && visibleCount < groups.length" ref="more" class="min-h-12 text-center"><UButton variant="outline" @click="visibleCount += 2">Carregar mais marcas</UButton></div>
      <UEmpty v-if="!groups?.length" title="Nenhum controle encontrado" />
    </template>
  </div>
</template>
