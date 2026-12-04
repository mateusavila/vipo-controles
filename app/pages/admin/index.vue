<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })

const controlsPage = ref(1)
const termsPage = ref(1)
const { data, error, status } = await useFetch('/api/admin/dashboard', {
  query: { controlsPage, termsPage },
})
</script>

<template>
  <h1 class="text-2xl font-semibold">Dashboard</h1>
  <UAlert v-if="error" title="Não foi possível carregar o relatório." color="error" />
  <p v-else-if="status === 'pending' && !data">Carregando…</p>
  <div v-else-if="data" class="space-y-5" :aria-busy="status === 'pending'">
    <section class="admin-panel">
      <h2 class="text-lg font-semibold">Controles mais encontrados</h2>
      <p class="text-sm text-muted">Cada busca conta uma vez para cada controle encontrado, mesmo que ele apareça em outra página de resultados.</p>
      <p v-if="!data.controlsTotal">Ainda não há buscas com resultados.</p>
      <div v-else class="overflow-x-auto">
        <table class="w-full text-left text-sm">
          <thead>
            <tr><th class="p-2">Código Vipo</th><th class="p-2">Controle</th><th class="p-2">Buscas</th><th class="p-2">Principais termos</th></tr>
          </thead>
          <tbody v-if="controlsPage !== data.controlsPage" aria-busy="true">
            <tr v-for="row in data.pageSize" :key="row" class="border-t border-default" aria-hidden="true">
              <td v-for="column in 4" :key="column" class="p-2">
                <USkeleton class="h-5 w-full max-w-32" />
              </td>
            </tr>
          </tbody>
          <tbody v-else>
            <tr v-for="row in data.controls" :key="row.id" class="border-t border-default">
              <td class="p-2">{{ row.vipoCode }}</td>
              <td class="p-2">{{ row.name }}</td>
              <td class="p-2">{{ row.searchCount }}</td>
              <td class="p-2">
                <ul class="flex flex-wrap gap-1">
                  <li v-for="item in row.terms" :key="item.term">
                    <UBadge color="neutral" variant="soft">{{ item.term }} ({{ item.searchCount }})</UBadge>
                  </li>
                </ul>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div v-if="data.controlsTotal > data.pageSize" class="flex w-full justify-center">
        <UPagination
          v-model:page="controlsPage"
          :total="data.controlsTotal"
          :items-per-page="data.pageSize"
          :show-controls="false"
          :sibling-count="1"
          aria-label="Paginação de controles mais encontrados"
          class="max-w-full overflow-x-auto"
        />
      </div>
    </section>

    <section class="admin-panel mt-2">
      <h2 class="text-lg font-semibold">Termos mais buscados</h2>
      <p v-if="!data.termsTotal">As buscas aparecerão aqui conforme o catálogo for consultado.</p>
      <div v-else class="overflow-x-auto">
        <table class="w-full text-left text-sm">
          <thead>
            <tr><th class="p-2">Termo</th><th class="p-2">Buscas</th><th class="p-2">Sem resultado</th></tr>
          </thead>
          <tbody v-if="termsPage !== data.termsPage" aria-busy="true">
            <tr v-for="row in data.pageSize" :key="row" class="border-t border-default" aria-hidden="true">
              <td v-for="column in 3" :key="column" class="p-2">
                <USkeleton class="h-5 w-full max-w-32" />
              </td>
            </tr>
          </tbody>
          <tbody v-else>
            <tr v-for="row in data.terms" :key="row.id" class="border-t border-default">
              <td class="p-2">{{ row.term }}</td>
              <td class="p-2">{{ row.searchCount }}</td>
              <td class="p-2">{{ row.zeroResultCount }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div v-if="data.termsTotal > data.pageSize" class="flex w-full justify-center">
        <UPagination
          v-model:page="termsPage"
          :total="data.termsTotal"
          :items-per-page="data.pageSize"
          :show-controls="false"
          :sibling-count="1"
          aria-label="Paginação de termos mais buscados"
          class="max-w-full overflow-x-auto"
        />
      </div>
    </section>
  </div>
</template>
