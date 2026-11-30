<script setup>
import Icone from '../Icone.vue'

defineProps({
  texto: String,
})
</script>

<template>
  <div class="flex flex-col items-center gap-5 rounded-2xl border border-borda bg-white px-6 pt-11 pb-12 text-center sm:px-8 sm:pt-14 sm:pb-15">
    <div class="rounded-full border border-borda-leve p-1.5">
      <div class="flex size-[68px] items-center justify-center rounded-full border-[1.5px] border-dashed border-sucesso-borda bg-fundo-tabela text-sucesso">
        <Icone nome="sucesso" :tamanho="26" />
      </div>
    </div>
    <p class="font-serif text-[26px] leading-tight text-balance">{{ texto }}</p>
  </div>
</template>
