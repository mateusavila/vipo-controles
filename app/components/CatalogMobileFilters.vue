<script setup lang="ts">
const props = defineProps<{
  brands: { id: string; name: string }[]
  brandsError?: boolean
  category: string
  brandId?: string
  expanded: boolean
}>()
const emit = defineEmits<{
  close: []
  retry: []
  apply: [value: { category: string; brandId?: string; expanded: boolean }]
}>()
const draftCategory = ref(props.category)
const draftBrand = ref(props.brandId)
const draftExpanded = ref(props.expanded)
const dialog = useTemplateRef<HTMLDialogElement>('dialog')
let desktop: MediaQueryList | undefined
function onDesktop() { if (desktop?.matches) emit('close') }
function apply() {
  emit('apply', { category: draftCategory.value, brandId: draftBrand.value, expanded: draftExpanded.value })
}
onMounted(() => {
  dialog.value?.showModal()
  desktop = window.matchMedia('(min-width: 640px)')
  desktop.addEventListener('change', onDesktop)
  onDesktop()
})
onBeforeUnmount(() => { desktop?.removeEventListener('change', onDesktop); dialog.value?.close() })
</script>

<template>
  <dialog ref="dialog" aria-labelledby="catalog-filters-title" class="catalog-filters fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-hidden border-0 bg-default p-0 text-default" @cancel.prevent="emit('close')">
    <form class="grid h-full min-h-0 grid-rows-[70px_minmax(0,1fr)_70px]" @submit.prevent="apply">
      <header class="flex items-center justify-between gap-3 border-b border-default px-4">
        <h2 id="catalog-filters-title" class="text-xl font-semibold">Filtros avançados</h2>
        <UButton type="button" icon="i-lucide-x" aria-label="Fechar filtros" color="neutral" variant="ghost" autofocus @click="emit('close')" />
      </header>
      <div class="min-h-0 overflow-y-auto overscroll-contain p-4">
        <fieldset class="mb-6"><legend class="font-semibold">Formato de exibição</legend>
          <FormatItemToggle v-model="draftExpanded" />
        </fieldset>
        <fieldset class="mb-6"><legend class="font-semibold">Tipo de controle</legend>
          <CategoryFilters v-model="draftCategory" />
        </fieldset>
        <fieldset><legend class="font-semibold">Marca</legend>
          <BrandFilters v-model="draftBrand" :brands="brands" />
          <div v-if="brandsError" role="alert" class="mt-3"><p>Não foi possível carregar as marcas.</p><UButton type="button" variant="outline" @click="emit('retry')">Tentar novamente</UButton></div>
          <p v-else-if="!brands.length" class="mt-3 text-muted">Nenhuma marca disponível.</p>
        </fieldset>
      </div>
      <footer class="flex items-center justify-between gap-3 border-t border-default px-4">
        <UButton type="button" color="neutral" variant="outline" @click="emit('close')">Cancelar</UButton>
        <UButton type="submit" icon="i-lucide-check">Aplicar filtros</UButton>
      </footer>
    </form>
  </dialog>
</template>

<style>
html:has(.catalog-filters[open]) { overflow: hidden; }
.catalog-filters::backdrop { background: rgb(0 0 0 / 0.5); }
</style>
