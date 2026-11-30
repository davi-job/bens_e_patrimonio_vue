<script setup>
import Icone from '../Icone.vue'

defineProps({
  sobretitulo: String,
  titulo: String,
  link: String,
  textoDoLink: String,
})
</script>

<template>
  <section class="flex min-w-0 flex-col gap-5 border-t border-tinta pt-3.5 sm:gap-[22px] sm:pt-4">
    <header class="flex flex-wrap items-baseline-last justify-between gap-x-4 gap-y-1">
      <div class="flex min-w-0 flex-col gap-1.5">
        <p class="sobretitulo">{{ sobretitulo }}</p>
        <h2 class="text-[17px] leading-tight font-semibold tracking-[-0.015em] sm:text-[19px]">{{ titulo }}</h2>
      </div>
      <RouterLink
        v-if="link"
        :to="link"
        class="group -my-1.5 inline-flex min-h-11 items-center gap-1 text-[13.5px] font-semibold whitespace-nowrap text-primaria hover:underline sm:my-0 sm:min-h-8"
      >
        {{ textoDoLink }}
        <Icone nome="seta" :tamanho="16" class="transition-transform group-hover:translate-x-0.5" />
      </RouterLink>
    </header>

    <slot></slot>
  </section>
</template>
