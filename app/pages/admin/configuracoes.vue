<script setup lang="ts">
import { showcaseDuration } from '~~/shared/showcase'

definePageMeta({ layout: 'admin', middleware: 'admin' })

const { data, error, refresh } = await useFetch('/api/showcase-settings')
const seconds = ref<number>(data.value?.durationSeconds ?? showcaseDuration.default)
const saving = ref(false)
const clearing = ref(false)
async function clearCache() {
  clearing.value = true
  try {
    await $fetch('/api/admin/cache', { method: 'POST' })
    await refresh()
    toast.add({ title: 'Cache renovado', color: 'success' })
  } catch { toast.add({ title: 'Não foi possível renovar o cache', color: 'error' }) }
  finally { clearing.value = false }
}
const toast = useToast()

watch(data, value => {
  if (value) seconds.value = value.durationSeconds
})

async function save() {
  saving.value = true
  try {
    const result = await $fetch('/api/admin/showcase-settings', {
      method: 'PUT',
      body: { durationSeconds: seconds.value },
    })
    data.value = result
    toast.add({ title: 'Configurações salvas', color: 'success' })
  } catch {
    toast.add({ title: 'Não foi possível salvar as configurações', color: 'error' })
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <h1 class="text-2xl font-semibold">Configurações</h1>
  <UAlert v-if="error" title="Não foi possível carregar as configurações." color="error" />
  <UButton v-if="error" class="mt-3" variant="outline" @click="() => refresh()">Tentar novamente</UButton>
  <div class="w-full flex gap-5">
    <form v-if="data" class="admin-panel max-w-1/2 w-full" @submit.prevent="save">
      <UFormField :label="`Tempo por foto no Mostruário · ${seconds} s`">
        <USlider v-model="seconds" :min="showcaseDuration.min" :max="showcaseDuration.max" :step="1"
          :disabled="saving" aria-label="Tempo por foto no Mostruário em segundos" />
      </UFormField>
      <UButton type="submit" class="justify-self-start" :loading="saving"
        :disabled="seconds === data.durationSeconds">Salvar</UButton>
    </form>
    <div class="admin-panel max-w-1/2 w-full">
      <UFormField :label="`Cache`">
        <UButton icon="i-lucide-refresh-cw" :loading="clearing" @click="clearCache">Limpar e reconstruir cache</UButton>
      </UFormField>
    </div>
  </div>
</template>
