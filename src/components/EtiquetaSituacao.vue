<script setup>
import { situacoes } from '../dados.js'

defineProps({
  situacao: String,
})

const cores = {
  em_uso: { fundo: 'bg-primaria-clara text-primaria', ponto: 'bg-primaria' },
  disponivel: { fundo: 'bg-sucesso-fundo text-sucesso-texto', ponto: 'bg-marca' },
  em_manutencao: { fundo: 'bg-atencao-fundo text-atencao-texto', ponto: 'bg-manutencao' },
  emprestado: { fundo: 'bg-emprestado-fundo text-emprestado-texto', ponto: 'bg-emprestado' },
  aguardando_baixa: { fundo: 'bg-erro-fundo text-erro-texto', ponto: 'bg-erro' },
  baixado: { fundo: 'bg-fundo text-suave', ponto: 'bg-icone' },
}
</script>

<template>
  <span class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[12.5px] font-semibold whitespace-nowrap" :class="cores[situacao].fundo">
    <span class="size-1.5 rounded-full" :class="cores[situacao].ponto"></span>
    {{ situacoes[situacao] }}
  </span>
</template>
