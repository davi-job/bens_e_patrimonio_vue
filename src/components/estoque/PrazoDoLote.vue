<script setup>
import { computed } from 'vue'
import { diasAte } from '../../formatar.js'
import Icone from '../Icone.vue'

const props = defineProps({
  validade: String,
})

const dias = computed(() => diasAte(props.validade))

const texto = computed(() => {
  if (dias.value < -1) {
    return 'vencido há ' + dias.value * -1 + ' dias'
  }
  if (dias.value === -1) {
    return 'vencido ontem'
  }
  if (dias.value === 0) {
    return 'vence hoje'
  }
  if (dias.value === 1) {
    return 'vence amanhã'
  }
  return 'vence em ' + dias.value + ' dias'
})

const cor = computed(() => {
  if (dias.value < 0) {
    return 'font-medium text-erro'
  }
  if (dias.value <= 30) {
    return 'font-medium text-atencao'
  }
  return 'text-suave'
})
</script>

<template>
  <span v-if="validade" class="inline-flex items-center gap-1" :class="cor">
    <Icone v-if="dias < 0" nome="atencao" :tamanho="13" />
    {{ texto }}
  </span>
</template>
