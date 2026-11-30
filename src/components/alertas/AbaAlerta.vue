<script setup>
import { computed } from 'vue'

const props = defineProps({
  rotulo: String,
  total: Number,
  tom: String,
  link: Object,
  ativa: Boolean,
})

const corDaContagem = computed(() => {
  if (props.ativa) {
    return 'bg-tinta text-white'
  }
  if (props.tom === 'erro') {
    return 'bg-erro-fundo text-erro-texto'
  }
  if (props.tom === 'atencao') {
    return 'bg-atencao-etiqueta text-atencao-texto'
  }
  return 'bg-fundo text-suave'
})
</script>

<template>
  <RouterLink
    :to="link"
    :aria-current="ativa ? 'page' : null"
    class="-mb-px flex min-h-[46px] flex-col items-center justify-end gap-1 border-b-2 px-1 pt-1.5 pb-2 text-center text-sm leading-snug transition-colors sm:flex-row sm:gap-2 sm:px-3.5 sm:py-0 sm:text-[14.5px] sm:leading-normal sm:whitespace-nowrap"
    :class="ativa ? 'border-tinta font-semibold text-tinta' : 'border-transparent font-medium text-suave hover:border-borda-botao hover:text-tinta'"
  >
    {{ rotulo }}
    <span class="inline-flex h-5 min-w-[22px] items-center justify-center rounded-full px-[7px] font-mono text-[11px] font-medium" :class="corDaContagem">
      {{ total }}
    </span>
  </RouterLink>
</template>
