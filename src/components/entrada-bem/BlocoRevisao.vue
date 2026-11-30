<script setup>
import Icone from '../Icone.vue'
import EtiquetaSituacao from '../EtiquetaSituacao.vue'

defineProps({
  titulo: String,
  linhas: Array,
})

const emit = defineEmits(['alterar'])
</script>

<template>
  <section class="px-4 py-6 sm:p-7">
    <div class="mb-4 flex items-center justify-between gap-3">
      <h2 class="font-serif text-[23px] leading-[1.15] tracking-[-0.01em] lg:text-2xl">{{ titulo }}</h2>
      <button type="button" class="botao -my-2 px-2 text-primaria hover:bg-fundo hover:text-primaria-escura" @click="emit('alterar')">
        <Icone nome="editar" :tamanho="17" />
        Alterar
        <span class="sr-only">{{ titulo.toLowerCase() }}</span>
      </button>
    </div>

    <dl>
      <div
        v-for="linha in linhas"
        :key="linha.rotulo"
        class="flex flex-col gap-[3px] border-t border-borda-leve py-[11px] sm:grid sm:grid-cols-[minmax(0,3fr)_minmax(0,5fr)] sm:items-baseline sm:gap-4 sm:py-3"
      >
        <dt class="sobretitulo text-[10.5px] tracking-[0.09em]">{{ linha.rotulo }}</dt>
        <dd class="leading-[1.45] wrap-break-word">
          <EtiquetaSituacao v-if="linha.situacao" :situacao="linha.situacao" />
          <template v-else>{{ linha.valor }}</template>
        </dd>
      </div>
    </dl>
  </section>
</template>
