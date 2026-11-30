<script setup>
import { computed } from 'vue'

const props = defineProps({
  colunas: Array,
})

const maiorValor = computed(() => {
  const valores = props.colunas.map((coluna) => coluna.valor)
  return Math.max(...valores)
})

function alturaDaColuna(valor) {
  return (valor / maiorValor.value) * 100 + '%'
}
</script>

<template>
  <div class="flex pt-8">
    <div v-for="coluna in colunas" :key="coluna.mes" class="flex min-w-0 flex-1 flex-col items-center" :title="coluna.mes + ': ' + coluna.texto">
      <div
        class="flex h-[152px] w-full flex-col items-center justify-end border-b border-tinta bg-[linear-gradient(var(--color-borda-leve)_1px,transparent_1px)] bg-size-[100%_25%] sm:h-[168px] lg:h-[310px] xl:h-[168px]"
      >
        <span
          class="mb-1.5 font-mono text-[9.5px] leading-tight tracking-tighter whitespace-nowrap sm:text-[11px] sm:tracking-tight"
          :class="coluna.parcial ? 'font-semibold text-tinta' : 'font-medium text-suave'"
        >
          {{ coluna.texto }}
        </span>
        <span
          class="w-[58%] max-w-11 shrink-0 rounded-t-md rounded-b-xs"
          :class="coluna.parcial ? 'border-[1.5px] border-primaria bg-[repeating-linear-gradient(135deg,var(--color-primaria)_0_2px,var(--color-primaria-media)_2px_6px)]' : 'bg-primaria'"
          :style="{ height: alturaDaColuna(coluna.valor) }"
        ></span>
      </div>

      <p class="mt-2.5 font-mono text-[11px] leading-snug tracking-[0.06em] uppercase" :class="coluna.parcial ? 'font-semibold text-tinta' : 'font-medium text-rotulo'">
        {{ coluna.mes }}
      </p>
      <p v-if="coluna.parcial" class="font-mono text-[10px] leading-snug text-tinta">parcial</p>
    </div>
  </div>
</template>
