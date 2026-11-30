<script setup>
import { computed } from 'vue'
import Icone from '../Icone.vue'

const props = defineProps({
  etapas: Array,
  atual: Number,
})

const barras = {
  concluida: 'bg-marca',
  atual: 'bg-primaria',
  pendente: 'bg-borda',
}

const circulos = {
  concluida: 'border-sucesso-borda bg-marca-clara text-marca',
  atual: 'border-primaria bg-primaria text-white ring-4 ring-primaria-clara',
  pendente: 'border-borda-botao bg-white text-rotulo',
}

function situacao(numero) {
  if (numero < props.atual) {
    return 'concluida'
  }
  if (numero === props.atual) {
    return 'atual'
  }
  return 'pendente'
}

function doisDigitos(numero) {
  return String(numero).padStart(2, '0')
}

const lista = computed(() => {
  return props.etapas.map((nome, indice) => {
    return { nome: nome, numero: indice + 1, situacao: situacao(indice + 1) }
  })
})
</script>

<template>
  <div>
    <div class="sm:hidden">
      <p class="mb-2.5 flex flex-wrap items-baseline gap-x-2.5">
        <span class="sobretitulo">Etapa {{ doisDigitos(atual) }} de {{ doisDigitos(etapas.length) }}</span>
        <strong class="font-semibold">{{ etapas[atual - 1] }}</strong>
      </p>
      <div class="grid grid-cols-4 gap-1.5">
        <span v-for="etapa in lista" :key="etapa.nome" class="h-1 rounded-full" :class="barras[etapa.situacao]"></span>
      </div>
    </div>

    <ol class="hidden grid-cols-4 gap-3 sm:grid" aria-label="Etapas da entrada de bem">
      <li
        v-for="etapa in lista"
        :key="etapa.nome"
        class="relative flex min-w-0 items-center gap-3 pt-[18px]"
        :aria-current="etapa.situacao === 'atual' ? 'step' : null"
      >
        <span class="absolute inset-x-0 top-0 h-[3px] rounded-full" :class="barras[etapa.situacao]"></span>
        <span
          class="flex size-[30px] shrink-0 items-center justify-center rounded-full border font-mono text-[11.5px] font-medium"
          :class="circulos[etapa.situacao]"
        >
          <Icone v-if="etapa.situacao === 'concluida'" nome="concluido" :tamanho="15" />
          <template v-else>{{ doisDigitos(etapa.numero) }}</template>
        </span>
        <span class="flex min-w-0 flex-col gap-px">
          <span
            class="font-mono text-[10.5px] leading-snug font-medium tracking-[0.1em] uppercase"
            :class="etapa.situacao === 'atual' ? 'text-primaria' : 'text-rotulo'"
          >
            Etapa {{ etapa.numero }}
          </span>
          <strong
            class="truncate text-[14.5px] leading-tight font-semibold"
            :class="etapa.situacao === 'pendente' ? 'text-suave' : 'text-tinta'"
          >
            {{ etapa.nome }}
          </strong>
        </span>
        <span v-if="etapa.situacao === 'concluida'" class="sr-only">(concluída)</span>
      </li>
    </ol>
  </div>
</template>
