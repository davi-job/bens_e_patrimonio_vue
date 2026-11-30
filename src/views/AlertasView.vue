<script setup>
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { calcularAlertas, darBaixaNoLote } from '../loja.js'
import CabecalhoPagina from '../components/CabecalhoPagina.vue'
import Indicador from '../components/Indicador.vue'
import Aviso from '../components/Aviso.vue'
import IndicadorCompacto from '../components/alertas/IndicadorCompacto.vue'
import AbaAlerta from '../components/alertas/AbaAlerta.vue'
import ListaMinimo from '../components/alertas/ListaMinimo.vue'
import ListaVencendo from '../components/alertas/ListaVencendo.vue'
import ListaVencidos from '../components/alertas/ListaVencidos.vue'

const route = useRoute()
const alertas = computed(() => calcularAlertas())
const mensagem = ref('')

const trilha = [{ texto: 'Estoque', link: '/estoque' }, { texto: 'Alertas' }]

const abaAtual = computed(() => {
  if (route.query.aba === 'vencendo' || route.query.aba === 'vencidos') {
    return route.query.aba
  }
  return 'minimo'
})

function textoDoDetalhe(total, singular, plural) {
  if (total === 0) {
    return 'Tudo em dia'
  }
  if (total === 1) {
    return '1 ' + singular
  }
  return total + ' ' + plural
}

function tom(total, tomDoAlerta) {
  if (total === 0) {
    return 'normal'
  }
  return tomDoAlerta
}

const indicadores = computed(() => {
  const minimo = alertas.value.abaixoDoMinimo.length
  const vencendo = alertas.value.vencendo.length
  const vencidos = alertas.value.vencidos.length
  return [
    {
      aba: 'minimo',
      rotulo: 'Abaixo do mínimo',
      total: minimo,
      detalhe: textoDoDetalhe(minimo, 'item para repor', 'itens para repor'),
      tom: tom(minimo, 'atencao'),
    },
    {
      aba: 'vencendo',
      rotulo: 'Vencem em 30 dias',
      total: vencendo,
      detalhe: textoDoDetalhe(vencendo, 'lote para usar primeiro', 'lotes para usar primeiro'),
      tom: tom(vencendo, 'atencao'),
    },
    {
      aba: 'vencidos',
      rotulo: 'Vencidos',
      total: vencidos,
      detalhe: textoDoDetalhe(vencidos, 'lote para dar baixa', 'lotes para dar baixa'),
      tom: tom(vencidos, 'erro'),
    },
  ]
})

function linkDaAba(aba) {
  return { path: '/estoque/alertas', query: { aba } }
}

function darBaixa(alerta) {
  const lote = alerta.lote.codigo
  const item = alerta.linha.item.nome
  if (confirm('Dar baixa no lote ' + lote + ' de ' + item + '?')) {
    darBaixaNoLote(alerta.linha, alerta.lote)
    mensagem.value = 'Baixa registrada: lote ' + lote + ' de ' + item + '.'
  }
}
</script>

<template>
  <CabecalhoPagina
    :trilha="trilha"
    titulo="Alertas de estoque"
    descricao="Itens que precisam de reposição e lotes que vencem logo ou já venceram, em todos os almoxarifados."
  />

  <Aviso v-if="mensagem" tipo="sucesso" class="mb-8">{{ mensagem }}</Aviso>

  <div class="grid grid-cols-3 gap-2 sm:hidden">
    <IndicadorCompacto
      v-for="indicador in indicadores"
      :key="indicador.aba"
      :rotulo="indicador.rotulo"
      :valor="indicador.total"
      :tom="indicador.tom"
      :link="linkDaAba(indicador.aba)"
    />
  </div>

  <div class="hidden gap-px border-y border-borda border-t-tinta bg-borda sm:grid sm:grid-cols-3">
    <Indicador
      v-for="indicador in indicadores"
      :key="indicador.aba"
      class="sm:nth-3:pl-5"
      :rotulo="indicador.rotulo"
      :valor="indicador.total"
      :detalhe="indicador.detalhe"
      :tom="indicador.tom"
      :link="linkDaAba(indicador.aba)"
    />
  </div>

  <nav class="mt-8 grid grid-cols-3 border-b border-borda sm:flex sm:gap-1" aria-label="Tipo de alerta">
    <AbaAlerta
      v-for="indicador in indicadores"
      :key="indicador.aba"
      :rotulo="indicador.rotulo"
      :total="indicador.total"
      :tom="indicador.tom"
      :link="linkDaAba(indicador.aba)"
      :ativa="abaAtual === indicador.aba"
    />
  </nav>

  <div class="mt-8">
    <ListaMinimo v-if="abaAtual === 'minimo'" :linhas="alertas.abaixoDoMinimo" />
    <ListaVencendo v-else-if="abaAtual === 'vencendo'" :alertas="alertas.vencendo" />
    <ListaVencidos v-else :alertas="alertas.vencidos" @dar-baixa="darBaixa" />
  </div>
</template>
