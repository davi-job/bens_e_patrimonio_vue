<script setup>
defineProps({
  titulo: String,
  detalhe: String,
})
</script>

<template>
  <div class="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-t-[1.5px] border-tinta pt-3.5">
    <h2 class="font-serif text-2xl leading-[1.1] tracking-[-0.01em]">{{ titulo }}</h2>
    <span v-if="detalhe" class="sobretitulo">{{ detalhe }}</span>
  </div>
</template>
