<script setup>
import Icone from './Icone.vue'

defineProps({
  tipo: { type: String, default: 'info' },
  titulo: String,
})

const estilos = {
  sucesso: { caixa: 'border-sucesso-borda bg-sucesso-fundo text-sucesso-texto', icone: 'sucesso' },
  atencao: { caixa: 'border-atencao-borda bg-atencao-fundo text-atencao-texto', icone: 'atencao' },
  erro: { caixa: 'border-erro-borda bg-erro-fundo text-erro-texto', icone: 'alerta' },
  info: { caixa: 'border-borda bg-fundo-tabela text-medio', icone: 'informacao' },
}
</script>

<template>
  <div class="flex gap-3 rounded-2xl border px-4 py-3.5" :class="estilos[tipo].caixa" role="status">
    <Icone :nome="estilos[tipo].icone" :tamanho="18" class="mt-0.5" />
    <div class="flex-1 text-sm">
      <p v-if="titulo" class="font-semibold">{{ titulo }}</p>
      <slot></slot>
    </div>
  </div>
</template>
