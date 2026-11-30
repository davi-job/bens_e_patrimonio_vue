<script setup>
import Icone from '../Icone.vue'

defineProps({
  rotulo: String,
  valor: Number,
  tom: String,
  link: Object,
})

const cores = {
  normal: 'text-tinta',
  atencao: 'text-atencao-texto',
  erro: 'text-erro-texto',
}
</script>

<template>
  <RouterLink :to="link" class="relative block rounded-[14px] border border-borda bg-white p-3 shadow-cartao hover:bg-fundo-tabela">
    <p class="min-h-[2.8em] pr-4 font-mono text-[10px] leading-[1.4] font-medium tracking-[0.04em] text-rotulo uppercase">{{ rotulo }}</p>
    <p class="mt-1.5 text-2xl leading-none font-semibold tracking-tight" :class="cores[tom]">{{ valor }}</p>
    <Icone nome="seta" :tamanho="14" class="absolute top-3 right-2 text-rotulo" />
  </RouterLink>
</template>
