<script setup>
import { dataHora } from '../../formatar.js'
import Icone from '../Icone.vue'

defineProps({
  historico: Array,
})

const tipos = {
  entrada: { titulo: 'Entrada', icone: 'entrada', cor: 'bg-sucesso-fundo text-sucesso' },
  termo: { titulo: 'Termo de responsabilidade', icone: 'documento', cor: 'bg-fundo text-medio' },
  transferencia: { titulo: 'Transferência', icone: 'transferencia', cor: 'bg-primaria-clara text-primaria' },
  inventario: { titulo: 'Inventário', icone: 'inventario', cor: 'bg-primaria-clara text-primaria' },
  mudanca_situacao: { titulo: 'Mudança de situação', icone: 'historico', cor: 'bg-primaria-clara text-primaria' },
  emprestimo: { titulo: 'Empréstimo', icone: 'saida', cor: 'bg-emprestado-fundo text-emprestado' },
  retorno: { titulo: 'Retorno', icone: 'entrada', cor: 'bg-sucesso-fundo text-sucesso' },
  manutencao: { titulo: 'Manutenção', icone: 'editar', cor: 'bg-atencao-fundo text-atencao' },
  baixa_solicitada: { titulo: 'Baixa solicitada', icone: 'atencao', cor: 'bg-atencao-fundo text-atencao' },
  baixa_aprovada: { titulo: 'Baixa aprovada', icone: 'remover', cor: 'bg-erro-fundo text-erro' },
  baixa_rejeitada: { titulo: 'Baixa rejeitada', icone: 'alerta', cor: 'bg-fundo text-medio' },
}
</script>

<template>
  <ol>
    <li v-for="(registro, indice) in historico" :key="indice" class="relative flex gap-3.5 pb-5 last:pb-0">
      <span v-if="indice < historico.length - 1" class="absolute top-[34px] bottom-1.5 left-[13.5px] w-px bg-borda"></span>

      <span class="flex size-7 shrink-0 items-center justify-center rounded-full border border-current/15" :class="tipos[registro.tipo].cor">
        <Icone :nome="tipos[registro.tipo].icone" :tamanho="15" />
      </span>

      <div class="flex min-w-0 flex-1 flex-col gap-[3px] pt-1">
        <p class="text-[14.5px] leading-[1.35] font-semibold">{{ tipos[registro.tipo].titulo }}</p>
        <p class="text-sm leading-normal wrap-anywhere text-medio">{{ registro.descricao }}</p>
        <p class="mt-px text-[12.5px] leading-[1.45] text-suave">
          <span class="mr-0.5 font-mono text-[11.5px] font-medium tracking-[-0.01em] text-medio">{{ dataHora(registro.data) }}</span>
          · {{ registro.usuario }}
        </p>
      </div>
    </li>
  </ol>
</template>
