<script setup>
import { dinheiro } from '../../formatar.js'
import EtiquetaSituacao from '../EtiquetaSituacao.vue'
import NumeroPatrimonio from '../NumeroPatrimonio.vue'
import EtiquetaAtraso from './EtiquetaAtraso.vue'
import LinhaCartao from './LinhaCartao.vue'

defineProps({
  bem: Object,
})
</script>

<template>
  <li class="relative rounded-[14px] border border-borda bg-white px-4 pt-3.5 pb-2.5 shadow-cartao">
    <RouterLink
      :to="'/bens/' + bem.numero"
      class="block text-base leading-[1.3] font-semibold tracking-[-0.01em] text-primaria after:absolute after:inset-0 after:rounded-[14px]"
    >
      {{ bem.descricao }}
    </RouterLink>
    <p class="mt-0.5 text-[13px] leading-[1.4] text-suave">{{ bem.categoria }}</p>

    <div class="mt-1.5 mb-0.5 flex flex-wrap items-center gap-1.5">
      <EtiquetaSituacao :situacao="bem.situacao" />
      <EtiquetaAtraso :bem="bem" />
    </div>

    <dl class="text-[14.5px] tabular-nums">
      <LinhaCartao rotulo="Nº de patrimônio">
        <NumeroPatrimonio :numero="bem.numero" class="whitespace-nowrap" />
      </LinhaCartao>
      <LinhaCartao rotulo="Local">
        {{ bem.local }}
        <span class="block text-[13px] text-suave">{{ bem.unidade }}</span>
      </LinhaCartao>
      <LinhaCartao rotulo="Responsável">
        <span v-if="bem.responsavel">{{ bem.responsavel }}</span>
        <span v-else class="text-icone">—</span>
      </LinhaCartao>
      <LinhaCartao rotulo="Valor">
        {{ dinheiro(bem.valor) }}
      </LinhaCartao>
    </dl>
  </li>
</template>
