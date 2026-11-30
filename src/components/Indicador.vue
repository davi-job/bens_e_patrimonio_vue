<script setup>
import Icone from './Icone.vue'

defineProps({
  rotulo: String,
  valor: [String, Number],
  detalhe: String,
  tom: { type: String, default: 'normal' },
  link: [String, Object],
})

const coresDoValor = {
  normal: 'text-tinta',
  atencao: 'text-atencao-texto',
  erro: 'text-erro-texto',
}

const coresDoDetalhe = {
  normal: 'text-suave',
  atencao: 'text-atencao',
  erro: 'text-erro',
}
</script>

<template>
  <component
    :is="link ? 'RouterLink' : 'div'"
    :to="link"
    class="group block bg-white py-5 pr-4 pl-4 first:pl-0 nth-3:pl-0 sm:pl-5 xl:nth-3:pl-5 xl:last:pr-0"
    :class="link ? 'hover:bg-fundo-tabela' : ''"
  >
    <p class="sobretitulo flex min-h-8 items-start justify-between gap-2 sm:min-h-0 sm:items-center">
      {{ rotulo }}
      <Icone v-if="link" nome="seta" :tamanho="16" class="hidden text-rotulo transition-transform group-hover:translate-x-0.5 sm:block" />
    </p>
    <p class="mt-2.5 text-[26px] leading-none sm:text-[32px] font-semibold tracking-tight" :class="coresDoValor[tom]">
      <slot>{{ valor }}</slot>
    </p>
    <p class="mt-3 text-[13px]" :class="coresDoDetalhe[tom]">{{ detalhe }}</p>
  </component>
</template>
