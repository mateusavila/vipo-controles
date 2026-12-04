<script setup lang="ts">
import type { Control, ControlsResponse } from '~~/shared/types'
import { showcaseDuration } from '~~/shared/showcase'

const emit = defineEmits<{ close: [] }>()
const dialog = useTemplateRef<HTMLDialogElement>('dialog')
const photos = shallowRef<Control[]>([])
const frame = ref(0)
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
const current = computed(() => filteredPhotos.value[frame.value])
const abort = new AbortController()
const duration = ref<number>(showcaseDuration.default * 1000)
let timer: ReturnType<typeof setInterval> | undefined

const request = $fetch as (url: string, options: {
  query: object
  signal: AbortSignal
  retry: number
}) => Promise<ControlsResponse>

watch([filteredPhotos, duration], () => {
  clearInterval(timer)
  frame.value = 0
  progressKey.value++
  if (!filteredPhotos.value.length) return
  timer = setInterval(() => {
    frame.value = (frame.value + 1) % filteredPhotos.value.length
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
    class="showcase fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none bg-muted text-default"
    @cancel.prevent="emit('close')"
  >
    <div class="relative grid h-full place-items-center px-6 py-14">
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
        <label class="grid gap-1 text-sm">
          Categoria
          <select v-model="category" class="w-full rounded-md border border-default bg-default p-2">
            <option value="">Todas as categorias</option>
            <option value="tv">TV</option>
            <option value="receptor">Receptor</option>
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
        <img v-if="current" :key="current.id" :src="current.photoUrl ?? undefined"
          :alt="`Controle Vipo ${current.vipoCode}`"
          class="absolute inset-0 m-auto h-[calc(100%-7rem)] w-[calc(100%-3rem)] object-contain">
      </Transition>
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
