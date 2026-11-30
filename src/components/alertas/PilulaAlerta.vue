<script setup>
import Icone from '../Icone.vue'

defineProps({
  icone: String,
  texto: String,
})
</script>

<template>
  <span class="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-atencao-etiqueta py-0.5 pr-2.5 pl-[7px] text-[12.5px] leading-5 font-semibold whitespace-nowrap text-atencao-texto">
    <Icone :nome="icone" :tamanho="14" class="text-atencao" />
    {{ texto }}
  </span>
</template>
