<script setup lang="ts">
import { showcaseDuration } from '~~/shared/showcase'

definePageMeta({ layout: 'admin', middleware: 'admin' })

const { data, error, refresh } = await useFetch('/api/showcase-settings')
const seconds = ref<number>(data.value?.durationSeconds ?? showcaseDuration.default)
const saving = ref(false)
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
  <form v-if="data" class="admin-panel max-w-lg" @submit.prevent="save">
    <UFormField :label="`Tempo por foto no Mostruário · ${seconds} s`">
      <USlider v-model="seconds" :min="showcaseDuration.min" :max="showcaseDuration.max" :step="1"
        :disabled="saving" aria-label="Tempo por foto no Mostruário em segundos" />
    </UFormField>
    <UButton type="submit" class="justify-self-start" :loading="saving"
      :disabled="seconds === data.durationSeconds">Salvar</UButton>
  </form>
</template>
