<script setup lang="ts">
import type { Control, ControlsResponse } from '~~/shared/types'
const props = defineProps<{ group: { id: string; name: string; total: number }; search: string; category: string; expanded?: boolean }>()
const root = useTemplateRef<HTMLElement>('root')
const sentinel = useTemplateRef<HTMLElement>('sentinel')
const items = ref<Control[]>([])
const pending = ref(false)
const failed = ref(false)
const page = ref(1)
const done = ref(false)
const abort = new AbortController()
let observer: IntersectionObserver | undefined
async function load() {
  if (pending.value || done.value || abort.signal.aborted) return
  pending.value = true
  failed.value = false
  try {
    const result = await $fetch<ControlsResponse>('/api/controls', { query: { q: props.search || undefined, brandId: props.group.id, category: props.category || undefined, page: page.value, pageSize: 12 }, signal: abort.signal })
    if (abort.signal.aborted) return
    const known = new Set(items.value.map(item => item.id))
    items.value.push(...result.items.filter(item => !known.has(item.id)))
    done.value = page.value * result.pageSize >= result.total || !result.items.length
    page.value++
  } catch { if (!abort.signal.aborted) failed.value = true }
  finally { pending.value = false }
}
onMounted(() => {
  observer = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting) && !failed.value) void load()
  }, { rootMargin: '300px' })
  if (sentinel.value) observer.observe(sentinel.value)
})
// Re-check visibility after appending a batch, including very wide screens.
watch(items, async () => {
  await nextTick()
  if (sentinel.value && !done.value) { observer?.unobserve(sentinel.value); observer?.observe(sentinel.value) }
}, { deep: true })
onBeforeUnmount(() => { abort.abort(); observer?.disconnect() })
</script>
<template>
<section ref="root">
  <h2 class="text-[20px] font-semibold">{{ group.name }} <span class="text-sm font-normal text-muted">({{ group.total }})</span></h2>
  <Grid><ControlItem v-for="item in items" :key="item.id" :data="item" :expanded="expanded" /></Grid>
  <div ref="sentinel" class="min-h-10 py-3 text-center">
    <USkeleton v-if="pending" class="h-20" />
    <UButton v-else-if="!done" color="neutral" variant="outline" @click="load">{{ failed ? 'Tentar novamente' : 'Carregar mais controles' }}</UButton>
  </div>
</section>
</template>
