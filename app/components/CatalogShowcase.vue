<script setup lang="ts">
import type { Control, ControlsResponse } from '~~/shared/types'
import { showcaseDuration } from '~~/shared/showcase'

const emit = defineEmits<{ close: [] }>()
const dialog = useTemplateRef<HTMLDialogElement>('dialog')
const photos = shallowRef<Control[]>([])
const frame = ref(0)
const mode = ref('single')
const pending = ref(true)
const failed = ref(false)
const filtersOpen = ref(false)
const category = ref('')
const selectedBrands = ref<string[]>([])
const progressKey = ref(0)
const brands = computed(() => {
  const unique = new Map(photos.value.flatMap(photo => photo.brands.map(item => [item.id, item.name] as const)))
  return [...unique].sort((a, b) => a[1].localeCompare(b[1], 'pt-BR'))
})
const filteredPhotos = computed(() => photos.value.filter(photo =>
  (!category.value || photo.category === category.value)
  && (!selectedBrands.value.length || photo.brands.some(item => selectedBrands.value.includes(item.id))),
))
const slides = computed(() => {
  if (mode.value === 'single') return filteredPhotos.value.map(item => ({ id: item.id, name: '', items: [item] }))
  const groups = new Map<string, { id: string; name: string; items: Control[] }>()
  for (const item of filteredPhotos.value) {
    for (const brand of item.brands.length ? item.brands : [{ id: 'none', name: 'Sem marca' }]) {
      if (selectedBrands.value.length && !selectedBrands.value.includes(brand.id)) continue
      if (!groups.has(brand.id)) groups.set(brand.id, { ...brand, items: [] })
      groups.get(brand.id)!.items.push(item)
    }
  }
  return [...groups.values()].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))
    .flatMap(group => {
      const pages = []
      for (let offset = 0; offset < group.items.length; offset += 8) {
        pages.push({ ...group, id: `${group.id}:${offset / 8}`, items: group.items.slice(offset, offset + 8) })
      }
      return pages
    })
})
const slide = computed(() => slides.value[frame.value])
const current = computed(() => slide.value?.items[0])
const currentBrand = computed(() => {
  if (mode.value === 'brands') return slide.value?.name ?? ''
  return current.value?.brands.map(brand => brand.name).join(' · ') || (current.value ? 'Sem marca' : '')
})
const abort = new AbortController()
const duration = ref<number>(showcaseDuration.default * 1000)
let timer: ReturnType<typeof setInterval> | undefined

const request = $fetch as (url: string, options: {
  query: object
  signal: AbortSignal
  retry: number
}) => Promise<ControlsResponse>

watch([slides, duration], () => {
  clearInterval(timer)
  frame.value = 0
  progressKey.value++
  if (!filteredPhotos.value.length) return
  timer = setInterval(() => {
    frame.value = (frame.value + 1) % slides.value.length
    progressKey.value++
  }, duration.value)
})

onMounted(async () => {
  dialog.value?.showModal()
  const settings = $fetch('/api/showcase-settings', { signal: abort.signal })
    .catch(() => ({ durationSeconds: showcaseDuration.default }))
  try {
    const found = new Map<string, Control>()
    const pageSize = 100
    for (let page = 1; !abort.signal.aborted; page++) {
      const result = await request('/api/controls', {
        query: { page, pageSize },
        signal: abort.signal,
        retry: 0,
      })
      for (const item of result.items) {
        if (item.photoUrl) found.set(item.id, item)
      }
      if (!result.items.length || page * result.pageSize >= result.total) break
    }
    const { durationSeconds } = await settings
    if (abort.signal.aborted) return
    duration.value = durationSeconds * 1000
    photos.value = [...found.values()]
  } catch {
    if (!abort.signal.aborted) failed.value = true
  } finally {
    if (!abort.signal.aborted) pending.value = false
  }
})

onBeforeUnmount(() => {
  abort.abort()
  clearInterval(timer)
  dialog.value?.close()
})
</script>

<template>
  <dialog
    ref="dialog"
    aria-label="Mostruário"
    class="showcase fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-hidden bg-muted text-default"
    @cancel.prevent="emit('close')"
  >
    <div class="relative grid h-full place-items-center px-6 py-14">
      <h2 v-if="currentBrand" aria-live="polite"
        class="pointer-events-none absolute inset-x-16 top-3 z-10 flex h-9 items-center justify-center overflow-hidden text-center text-xl font-semibold">
        <span class="truncate" :title="currentBrand">{{ currentBrand }}</span>
      </h2>
      <UButton
        type="button"
        icon="i-lucide-x"
        aria-label="Fechar mostruário"
        color="neutral"
        variant="ghost"
        class="absolute top-3 right-3 z-10"
        autofocus
        @click="emit('close')"
      />
      <UButton type="button" icon="i-lucide-list-filter" aria-label="Filtros do Mostruário"
        color="neutral" variant="ghost" class="absolute top-3 left-3 z-20"
        :aria-expanded="filtersOpen" aria-controls="showcase-filters"
        @click="filtersOpen = !filtersOpen" />
      <aside v-show="filtersOpen" id="showcase-filters" aria-label="Filtros do Mostruário"
        class="absolute top-14 left-3 z-20 grid max-h-[calc(100dvh-4rem)] w-72 overflow-y-auto max-w-[calc(100%-1.5rem)] gap-3 rounded-lg border border-default bg-default p-4 shadow-lg">
        <label class="grid gap-1 text-sm">Exibição
          <select v-model="mode" class="rounded-md border border-default bg-default p-2">
            <option value="single">Um controle por vez</option><option value="brands">Agrupado por marca</option>
          </select>
        </label>
        <label class="grid gap-1 text-sm">
          Categoria
          <select v-model="category" class="w-full rounded-md border border-default bg-default p-2">
            <option value="">Todas as categorias</option>
            <option value="tv">TV</option>
            <option value="receptor">Receptor</option>
            <option value="smart_box">Smart Box</option>
            <option value="ac">Ar Condicionado</option>
          </select>
        </label>
        <fieldset class="min-w-0 text-sm">
          <legend class="mb-1">Marcas</legend>
          <div class="grid max-h-40 gap-2 overflow-y-auto rounded-md border border-default p-2">
            <label v-for="[id, name] in brands" :key="id" class="flex items-center gap-2">
              <input v-model="selectedBrands" type="checkbox" :value="id" class="shrink-0 accent-primary">
              <span class="break-words">{{ name }}</span>
            </label>
            <p v-if="!brands.length" class="text-muted">Nenhuma marca disponível.</p>
          </div>
          <UButton v-if="selectedBrands.length" type="button" color="neutral" variant="link"
            class="mt-1" @click="selectedBrands = []">Limpar marcas</UButton>
          <p v-else class="mt-1 text-muted">Todas as marcas</p>
        </fieldset>
      </aside>
      <div v-if="current" :key="progressKey" aria-hidden="true"
        class="showcase-progress absolute inset-x-0 top-0 h-1 origin-left bg-primary"
        :style="{ animationDuration: `${duration}ms` }" />
      <Transition name="showcase-fade">
        <img v-if="current && mode === 'single'" :key="current.id" :src="current.photoUrl ?? undefined"
          :alt="`Controle Vipo ${current.vipoCode}`"
          class="absolute inset-0 m-auto h-[calc(100%-7rem)] w-[calc(100%-3rem)] object-contain">
      </Transition>
      <section v-if="mode === 'brands' && slide" :key="slide.id"
        :aria-label="`Controles da marca ${slide.name}`"
        class="showcase-images absolute inset-x-6 top-14 bottom-8 grid min-h-0 min-w-0 gap-4 overflow-hidden"
        :style="{ gridTemplateColumns: `repeat(${Math.min(4, slide.items.length)}, minmax(0, 1fr))`, gridTemplateRows: `repeat(${Math.ceil(slide.items.length / 4)}, minmax(0, 1fr))` }">
        <div v-for="item in slide.items" :key="item.id" class="flex min-h-0 min-w-0 items-center justify-center overflow-hidden">
          <img :src="item.photoUrl ?? undefined" :alt="`Controle Vipo ${item.vipoCode}`"
            class="block h-full w-full min-h-0 min-w-0 object-contain" />
        </div>
      </section>
      <p v-if="pending" role="status">Carregando mostruário…</p>
      <p v-else-if="failed" role="alert">Não foi possível carregar o mostruário.</p>
      <p v-else-if="!current">Nenhuma foto disponível para os filtros selecionados.</p>
    </div>
  </dialog>
</template>

<style scoped>
.showcase::backdrop { background: var(--ui-bg-muted); }
.showcase-progress { animation: showcase-progress linear both; }
@keyframes showcase-progress {
  from { transform: scaleX(0); }
  to { transform: scaleX(1); }
}
.showcase-fade-enter-active, .showcase-fade-leave-active {
  transition: opacity 700ms ease;
}
.showcase-fade-enter-from, .showcase-fade-leave-to { opacity: 0; }
@media (prefers-reduced-motion: reduce) {
  .showcase-fade-enter-active, .showcase-fade-leave-active { transition: none; }
}
</style>
