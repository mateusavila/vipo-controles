<script setup lang="ts">
import type { Control } from '~~/shared/types';

defineProps<{
  expanded?: boolean
  data: Control
}>()

const limit = shallowRef(6)
</script>

<template>
  <div class="relative w-full min-w-0 flex bg-default rounded-[12px] shadow" :class="expanded ? 'flex-col' : 'sm:flex-nowrap flex-wrap'">
    <span class="absolute right-3 top-3 z-10 rounded bg-default p-1"><IconCategory :item="data" /></span>
    <div :class="expanded ? 'w-full flex justify-center p-4 bg-elevated rounded-t-[12px]' : 'sm:w-24 w-full flex justify-center p-4 bg-elevated sm:rounded-l-[12px] sm:rounded-t-none rounded-t-[12px]'">
      <img
        v-if="data.photoUrl"
        :src="data.photoUrl"
        :alt="data.name"
        width="60"
        height="200"
        :class="expanded ? 'w-full h-auto max-h-[450px] object-contain' : 'sm:max-w-16 max-w-full lg:h-full h-auto max-h-50 object-contain'" loading="lazy">
    </div>
    <div class="w-full min-w-0 [overflow-wrap:anywhere] p-6 rounded-r-[12px] flex flex-col justify-center">
      <p class="my-1.5">Código: <strong>{{data.vipoCode}}</strong></p>
      <p class="my-1.5">Marca(s): <strong>{{ data.brands.map(({name}) => name).join(", ")}}</strong></p>
      <template v-if="data.models.length">
        <p class="my-1.5">Modelos(s): <strong>{{ data.models.slice(0, limit).join(", ")}}</strong>
          <template v-if="data.models.length > limit">
            &nbsp;<UBadge>+ {{data.models.length - limit}} modelos</UBadge>
          </template>
        </p>
      </template>
    </div>
  </div>
</template>
