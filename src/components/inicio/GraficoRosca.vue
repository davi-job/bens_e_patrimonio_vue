<script setup>
import { computed } from 'vue'

const props = defineProps({
  fatias: Array,
  total: Number,
  rotuloDoCentro: String,
})

const raio = 42
const volta = 2 * Math.PI * raio
const folga = 1.4

const fatiasDesenhadas = computed(() => {
  const desenhadas = []
  let inicio = 0
  for (const fatia of props.fatias) {
    if (fatia.valor === 0) {
      continue
    }
    const tamanho = (fatia.valor / props.total) * volta
    desenhadas.push({
      ...fatia,
      traco: tamanho - folga + ' ' + volta,
      deslocamento: -(inicio + folga / 2),
    })
    inicio += tamanho
  }
  return desenhadas
})

function porcentagem(valor) {
  if (props.total === 0) {
    return '0%'
  }
  return Math.round((valor / props.total) * 100) + '%'
}
</script>

<template>
  <div class="flex flex-col items-center gap-4 sm:flex-row sm:gap-[22px] lg:flex-col xl:flex-row">
    <div class="relative size-[156px] shrink-0 lg:size-[132px]">
      <svg viewBox="0 0 100 100" class="size-full -rotate-90" aria-hidden="true">
        <circle v-if="total === 0" cx="50" cy="50" :r="raio" fill="none" stroke-width="8" class="stroke-borda-leve" />
        <RouterLink v-for="fatia in fatiasDesenhadas" :key="fatia.chave" :to="fatia.link" tabindex="-1">
          <circle
            cx="50"
            cy="50"
            :r="raio"
            fill="none"
            stroke-width="8"
            class="hover:stroke-10"
            :class="fatia.corDoTraco"
            :stroke-dasharray="fatia.traco"
            :stroke-dashoffset="fatia.deslocamento"
          >
            <title>{{ fatia.rotulo }}: {{ fatia.valor }} ({{ porcentagem(fatia.valor) }})</title>
          </circle>
        </RouterLink>
      </svg>
      <p class="absolute inset-[22%] flex flex-col items-center justify-center gap-1 text-center">
        <span class="font-serif text-[44px] leading-[0.9] tracking-tight lg:text-[37px]">{{ total }}</span>
        <span class="font-mono text-[10px] font-medium tracking-[0.1em] text-rotulo uppercase">{{ rotuloDoCentro }}</span>
      </p>
    </div>

    <ul class="w-full max-w-[460px] min-w-0 flex-1">
      <li v-for="fatia in fatias" :key="fatia.chave" class="border-t border-borda-leve first:border-t-0">
        <RouterLink
          :to="fatia.link"
          class="group flex min-h-11 items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm hover:bg-fundo-tabela lg:gap-2 lg:pr-0.5 lg:pl-1.5 lg:text-[13.5px]"
        >
          <span class="size-2.5 shrink-0 rounded-[3px]" :class="fatia.corDoPonto"></span>
          <span class="min-w-0 flex-1 leading-snug font-medium text-primaria group-hover:underline">{{ fatia.rotulo }}</span>
          <span class="font-mono text-[13px] font-medium text-tinta">{{ fatia.valor }}</span>
          <span class="w-12.5 text-right font-mono text-xs text-rotulo lg:w-10">{{ porcentagem(fatia.valor) }}</span>
        </RouterLink>
      </li>
    </ul>
  </div>
</template>
