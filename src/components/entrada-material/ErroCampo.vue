<script setup>
import Icone from '../Icone.vue'

defineProps({
  texto: String,
})
</script>

<template>
  <p v-if="texto" class="mt-1.5 flex items-start gap-1.5 text-[13px] leading-snug font-medium text-erro">
    <Icone nome="alerta" :tamanho="15" class="mt-px" />
    {{ texto }}
  </p>
</template>
