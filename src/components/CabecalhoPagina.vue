<script setup>
defineProps({
  trilha: { type: Array, default: () => [] },
  titulo: String,
  descricao: String,
  obrigatorios: Boolean,
})
</script>

<template>
  <header class="mb-8">
    <p v-if="trilha.length" class="sobretitulo mb-4 flex flex-wrap gap-2">
      <template v-for="(parte, indice) in trilha" :key="parte.texto">
        <span v-if="indice > 0">/</span>
        <RouterLink v-if="parte.link" :to="parte.link" class="hover:text-primaria">{{ parte.texto }}</RouterLink>
        <span v-else :class="trilha.length > 1 ? 'text-tinta' : ''">{{ parte.texto }}</span>
      </template>
    </p>

    <h1 class="font-serif text-[40px] leading-[1.05] tracking-tight sm:text-5xl">
      <slot name="titulo">{{ titulo }}</slot>
    </h1>

    <p v-if="descricao" class="mt-3 max-w-2xl text-base text-medio">{{ descricao }}</p>

    <p v-if="obrigatorios" class="mt-2.5 text-[13px] text-suave">
      Campos com <span class="font-semibold text-erro">*</span> são obrigatórios.
    </p>

    <div v-if="$slots.acoes" class="mt-6 flex flex-wrap gap-2">
      <slot name="acoes"></slot>
    </div>
  </header>
</template>
