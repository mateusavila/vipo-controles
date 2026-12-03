<script setup lang="ts">
import type { Control, ControlsResponse } from '~~/shared/types'

const props = defineProps<{ search: string, brandId?: string }>()
const emit = defineEmits<{ close: [] }>()
const dialog = useTemplateRef<HTMLDialogElement>('dialog')
const photos = shallowRef<Control[]>([])
const frame = ref(0)
const pending = ref(true)
const failed = ref(false)
const current = computed(() => photos.value[frame.value % photos.value.length])
const abort = new AbortController()
const duration = 8000
let timer: ReturnType<typeof setInterval> | undefined

const request = $fetch as (url: string, options: {
  query: object
  signal: AbortSignal
  retry: number
}) => Promise<ControlsResponse>

onMounted(async () => {
  dialog.value?.showModal()
  try {
    const found = new Map<string, Control>()
    const pageSize = 100
    for (let page = 1; !abort.signal.aborted; page++) {
      const result = await request('/api/controls', {
        query: { q: props.search || undefined, brandId: props.brandId, page, pageSize },
        signal: abort.signal,
        retry: 0,
      })
      for (const item of result.items) {
        if (item.photoUrl) found.set(item.id, item)
      }
      if (!result.items.length || page * result.pageSize >= result.total) break
    }
    if (abort.signal.aborted) return
    photos.value = [...found.values()]
    if (photos.value.length) timer = setInterval(() => frame.value++, duration)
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
      <div v-if="current" :key="`progress-${frame}`" aria-hidden="true"
        class="showcase-progress absolute inset-x-0 top-0 h-1 origin-left bg-primary"
        :style="{ animationDuration: `${duration}ms` }" />
      <Transition name="showcase-fade">
        <img v-if="current" :key="current.id" :src="current.photoUrl ?? undefined"
          :alt="`Controle Vipo ${current.vipoCode}`"
          class="absolute inset-0 m-auto h-[calc(100%-7rem)] w-[calc(100%-3rem)] object-contain">
      </Transition>
      <p v-if="pending" role="status">Carregando mostruário…</p>
      <p v-else-if="failed" role="alert">Não foi possível carregar o mostruário.</p>
      <p v-else-if="!current">Nenhuma foto encontrada para esta busca.</p>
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
