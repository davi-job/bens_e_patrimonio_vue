<script setup>
import { computed } from 'vue'
import { formas, conservacoes, organizacao } from '../../dados.js'
import { dinheiro, data } from '../../formatar.js'

const props = defineProps({
  novo: Object,
  etapa: Number,
})

const valorEmReais = computed(() => {
  if (props.novo.valor === '') {
    return ''
  }
  return dinheiro(Number(props.novo.valor))
})

const linhas = computed(() => {
  const lista = [{ etapa: 1, rotulo: 'Origem', valor: formas[props.novo.forma] }]

  if (props.novo.forma === 'compra_projeto') {
    lista.push({ etapa: 1, rotulo: 'Projeto', valor: props.novo.projeto })
  }
  if (props.novo.forma === 'doacao') {
    lista.push({ etapa: 1, rotulo: 'Doador', valor: props.novo.doador })
  }

  lista.push(
    { etapa: 1, rotulo: 'Valor', valor: valorEmReais.value },
    { etapa: 1, rotulo: 'Adquirido em', valor: data(props.novo.dataAquisicao) },
    { etapa: 2, rotulo: 'Categoria', valor: props.novo.categoria },
    { etapa: 2, rotulo: 'Conservação', valor: conservacoes[props.novo.conservacao] },
    { etapa: 3, rotulo: 'Unidade', valor: props.novo.unidade },
    { etapa: 3, rotulo: 'Local', valor: props.novo.local },
    { etapa: 3, rotulo: 'Responsável', valor: props.novo.responsavel },
  )
  return lista
})

const nomeDoBem = computed(() => {
  if (props.etapa > 2) {
    return props.novo.descricao
  }
  return ''
})

function preenchida(linha) {
  return props.etapa > linha.etapa && linha.valor
}
</script>

<template>
  <div class="flex flex-col gap-3.5 rounded-2xl border border-borda bg-white px-[22px] pt-5 pb-[18px] shadow-elevada">
    <div class="flex items-center justify-between gap-3">
      <span class="sobretitulo">{{ etapa === 4 ? 'Como fica a etiqueta' : 'Resumo das etapas concluídas' }}</span>
      <span class="font-mono text-[11px] text-rotulo">{{ etapa }}/4</span>
    </div>

    <div v-if="etapa === 4" class="rounded-xl bg-fundo p-4" aria-hidden="true">
      <div class="flex items-center gap-3 rounded-lg border border-borda bg-white p-3 shadow-cartao">
        <span
          class="flex size-[84px] shrink-0 items-center justify-center rounded border-[1.5px] border-dashed border-borda-campo bg-fundo-tabela font-mono text-sm font-medium tracking-[0.1em] text-icone"
        >
          QR
        </span>
        <div class="min-w-0">
          <p class="text-[8.5px] leading-tight font-bold tracking-[0.02em] uppercase">{{ organizacao }}</p>
          <p class="my-1.5 font-mono text-[13px] tracking-[0.04em] whitespace-nowrap text-icone">····-······</p>
          <p class="text-[11px] leading-snug wrap-break-word">{{ novo.descricao }}</p>
        </div>
      </div>
    </div>

    <template v-else>
      <span
        class="inline-flex items-center gap-2 self-start rounded-md border border-dashed border-borda-campo px-2 py-0.5 font-mono text-sm tracking-[0.08em] text-icone"
        aria-hidden="true"
      >
        <span class="size-2 rounded-full border border-borda-campo"></span>
        ····-······
      </span>

      <p class="font-serif text-2xl leading-[1.1] tracking-[-0.01em] text-balance wrap-break-word" :class="nomeDoBem ? '' : 'text-icone italic'">
        {{ nomeDoBem || 'O bem ganha nome na etapa 2' }}
      </p>

      <dl class="border-t border-borda">
        <div
          v-for="linha in linhas"
          :key="linha.rotulo"
          class="grid grid-cols-[92px_minmax(0,1fr)] items-baseline gap-3 border-b border-borda-leve py-2"
        >
          <dt class="sobretitulo text-[10px] tracking-[0.08em]">{{ linha.rotulo }}</dt>
          <dd v-if="preenchida(linha)" class="text-[13.5px] leading-[1.4] wrap-break-word">{{ linha.valor }}</dd>
          <dd v-else class="text-[13.5px] leading-[1.4] text-icone">—</dd>
        </div>
      </dl>
    </template>

    <p v-if="etapa === 4" class="text-[12.5px] leading-[1.45] text-suave">
      O número e o QR saem na etiqueta assim que você confirmar a entrada.
    </p>
    <p v-else class="text-[12.5px] leading-[1.45] text-suave">
      Cada etapa aparece aqui quando você clica em Continuar. O número de patrimônio é gerado ao confirmar.
    </p>
  </div>
</template>
