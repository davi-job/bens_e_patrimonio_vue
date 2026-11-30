<script setup>
import { computed } from 'vue'
import { diasAte } from '../../formatar.js'
import Icone from '../Icone.vue'

const props = defineProps({
  bem: Object,
})

const diasDeAtraso = computed(() => {
  const foraDaUnidade = props.bem.situacao === 'emprestado' || props.bem.situacao === 'em_manutencao'
  if (!foraDaUnidade || !props.bem.retornoPrevisto) {
    return 0
  }
  const dias = diasAte(props.bem.retornoPrevisto)
  if (dias >= 0) {
    return 0
  }
  return -dias
})

const texto = computed(() => {
  if (diasDeAtraso.value === 1) {
    return '1 dia de atraso'
  }
  return diasDeAtraso.value + ' dias de atraso'
})
</script>

<template>
  <span
    v-if="diasDeAtraso > 0"
    class="inline-flex items-center gap-1.5 rounded-full bg-erro-fundo py-0.5 pr-2.5 pl-[7px] text-[12.5px] font-semibold whitespace-nowrap text-erro-texto"
  >
    <Icone nome="relogio" :tamanho="14" class="text-erro" />
    {{ texto }}
  </span>
</template>
