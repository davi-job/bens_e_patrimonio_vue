<script setup>
import { computed } from 'vue'
import { data, dinheiro, quantidade } from '../../formatar.js'
import Icone from '../Icone.vue'
import MarcasSaldo from './MarcasSaldo.vue'
import PrazoDoLote from './PrazoDoLote.vue'

const props = defineProps({
  linha: Object,
  abaixoDoMinimo: Boolean,
  quantidadeVencida: Number,
  venceEmDias: { type: Number, default: null },
  disponiveis: String,
  temLotes: Boolean,
  textoDoBotao: String,
  aberto: Boolean,
})

const emit = defineEmits(['alternar'])

const divisoria = computed(() => {
  if (props.abaixoDoMinimo) {
    return 'border-atencao-etiqueta'
  }
  return 'border-borda-leve'
})
</script>

<template>
  <li
    class="overflow-hidden rounded-[14px] border shadow-cartao"
    :class="abaixoDoMinimo ? 'border-atencao-borda bg-atencao-fundo' : 'border-borda bg-white'"
  >
    <div class="flex items-start justify-between gap-3.5 px-4 pt-3.5 pb-3">
      <div class="min-w-0">
        <h2 class="text-base leading-snug font-semibold tracking-tight text-balance">{{ linha.item.nome }}</h2>
        <p class="mt-1 text-[13px] leading-snug text-suave">{{ linha.almoxarifado }} · {{ linha.item.categoria }}</p>
      </div>
      <div class="flex shrink-0 flex-col items-end gap-0.5 text-right tabular-nums">
        <span class="sobretitulo text-[10.5px]">Saldo</span>
        <span
          class="text-lg leading-tight font-semibold tracking-tight whitespace-nowrap"
          :class="abaixoDoMinimo ? 'text-atencao-texto' : 'text-tinta'"
        >
          {{ quantidade(linha.quantidade, linha.item.medida) }}
        </span>
        <span v-if="quantidadeVencida > 0" class="text-[13px] font-semibold text-erro-texto">{{ disponiveis }}</span>
        <span class="font-mono text-[11.5px] whitespace-nowrap text-rotulo">mín. {{ quantidade(linha.item.minimo, linha.item.medida) }}</span>
      </div>
    </div>

    <MarcasSaldo
      :abaixo-do-minimo="abaixoDoMinimo"
      :quantidade-vencida="quantidadeVencida"
      :vence-em-dias="venceEmDias"
      class="px-4 pb-3"
    />

    <div class="flex items-center justify-between gap-3 border-t px-4 py-2.5" :class="divisoria">
      <span class="sobretitulo text-[10.5px]">Custo médio</span>
      <span class="text-sm font-medium tabular-nums">{{ dinheiro(linha.custoMedio) }}</span>
    </div>

    <div v-if="temLotes" class="border-t" :class="divisoria">
      <button
        type="button"
        class="flex min-h-11 w-full cursor-pointer items-center justify-between gap-2 px-4 text-primaria"
        :aria-expanded="aberto"
        @click="emit('alternar')"
      >
        <span class="text-sm font-semibold">{{ textoDoBotao }}</span>
        <Icone nome="abrir" :tamanho="16" class="transition-transform duration-200" :class="aberto ? 'rotate-180' : ''" />
      </button>

      <ul v-if="aberto" class="px-4 pb-1.5">
        <li
          v-for="(lote, indice) in linha.lotes"
          :key="indice"
          class="flex items-baseline justify-between gap-3 border-t border-dashed py-2.5 text-sm tabular-nums"
          :class="abaixoDoMinimo ? 'border-atencao-borda' : 'border-borda'"
        >
          <span class="min-w-0">
            <span class="font-mono text-[13px] font-medium text-tinta">{{ lote.codigo }}</span>
            <span v-if="lote.validade" class="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[13px] text-suave">
              {{ data(lote.validade) }}
              <span class="text-icone" aria-hidden="true">·</span>
              <PrazoDoLote :validade="lote.validade" />
            </span>
            <span v-else class="mt-0.5 block text-[13px] text-suave">Sem validade</span>
          </span>
          <span class="shrink-0 font-semibold whitespace-nowrap">{{ quantidade(lote.quantidade, linha.item.medida) }}</span>
        </li>
      </ul>
    </div>
  </li>
</template>
