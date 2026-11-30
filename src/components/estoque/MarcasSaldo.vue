<script setup>
import Icone from '../Icone.vue'

defineProps({
  abaixoDoMinimo: Boolean,
  quantidadeVencida: Number,
  venceEmDias: { type: Number, default: null },
})

const pilula = 'inline-flex min-h-6 items-center gap-1.5 rounded-full py-0.5 pr-2.5 pl-[7px] text-[12.5px] leading-tight font-semibold whitespace-nowrap'

function textoVence(dias) {
  if (dias === 0) {
    return 'Vence hoje'
  }
  if (dias === 1) {
    return 'Vence amanhã'
  }
  return 'Vence em ' + dias + ' dias'
}
</script>

<template>
  <div v-if="abaixoDoMinimo || quantidadeVencida > 0 || venceEmDias !== null" class="flex flex-wrap gap-1.5 md:flex-col md:items-start md:gap-1">
    <span v-if="abaixoDoMinimo" :class="pilula" class="bg-atencao-etiqueta text-atencao-texto">
      <Icone nome="atencao" :tamanho="14" class="text-atencao" />
      Abaixo do mínimo
    </span>
    <span v-if="quantidadeVencida > 0" :class="pilula" class="bg-erro-fundo text-erro-texto">
      <Icone nome="atencao" :tamanho="14" class="text-erro" />
      Lote vencido
    </span>
    <span v-if="venceEmDias !== null" :class="pilula" class="bg-atencao-etiqueta text-atencao-texto">
      <Icone nome="calendario" :tamanho="14" class="text-atencao" />
      {{ textoVence(venceEmDias) }}
    </span>
  </div>
</template>
