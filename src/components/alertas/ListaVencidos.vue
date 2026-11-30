<script setup>
import { computed } from 'vue'
import { data, quantidade } from '../../formatar.js'
import Icone from '../Icone.vue'
import LinhaCartao from './LinhaCartao.vue'
import AlertasVazio from './AlertasVazio.vue'

const props = defineProps({
  alertas: Array,
})

const emit = defineEmits(['darBaixa'])

const rodape = computed(() => {
  let texto = props.alertas.length + ' lotes vencidos com saldo.'
  if (props.alertas.length === 1) {
    texto = '1 lote vencido com saldo.'
  }
  return texto + ' Lote vencido não pode sair para uso: dê baixa por vencimento.'
})

function vencidoHa(dias) {
  const passados = -dias
  if (passados === 1) {
    return 'vencido há 1 dia'
  }
  return 'vencido há ' + passados + ' dias'
}
</script>

<template>
  <AlertasVazio v-if="alertas.length === 0" texto="Nenhum lote vencido." />

  <section v-else aria-label="Lotes vencidos com saldo">
    <div class="hidden overflow-hidden rounded-2xl border border-borda bg-white md:block">
      <div class="overflow-x-auto">
        <table class="w-full text-[14.5px] tabular-nums">
          <thead>
            <tr class="sobretitulo border-b border-borda text-[10.5px] whitespace-nowrap">
              <th scope="col" class="pt-3.5 pr-2.5 pb-2.5 pl-5 text-left font-medium">Item</th>
              <th scope="col" class="px-2.5 pt-3.5 pb-2.5 text-left font-medium">Lote</th>
              <th scope="col" class="px-2.5 pt-3.5 pb-2.5 text-left font-medium">Validade</th>
              <th scope="col" class="px-2.5 pt-3.5 pb-2.5 text-right font-medium">Quantidade</th>
              <th scope="col" class="w-px pt-3.5 pr-3 pb-2.5 pl-6"><span class="sr-only">Ações</span></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="alerta in alertas" :key="alerta.lote.codigo" class="border-t border-borda-leve transition-colors first:border-t-0 hover:bg-fundo-tabela">
              <th scope="row" class="min-w-40 py-3 pr-2.5 pl-5 text-left font-semibold">
                {{ alerta.linha.item.nome }}
                <span class="mt-0.5 block text-[13px] font-normal text-suave">{{ alerta.linha.almoxarifado }}</span>
              </th>
              <td class="px-2.5 py-3 font-mono text-[13px] font-medium tracking-tight">{{ alerta.lote.codigo }}</td>
              <td class="px-2.5 py-3 whitespace-nowrap">
                <span class="block">{{ data(alerta.lote.validade) }}</span>
                <span class="mt-0.5 block text-[13px] font-medium text-erro">{{ vencidoHa(alerta.dias) }}</span>
              </td>
              <td class="px-2.5 py-3 text-right font-semibold whitespace-nowrap">{{ quantidade(alerta.lote.quantidade, alerta.linha.item.medida) }}</td>
              <td class="py-3 pr-3 pl-6 text-right">
                <button type="button" class="botao botao-secundario border-erro-borda text-sm text-erro-texto hover:border-erro hover:bg-erro-fundo" @click="emit('darBaixa', alerta)">
                  <Icone nome="remover" :tamanho="16" class="text-erro" />
                  Dar baixa
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="border-t border-borda bg-fundo-tabela px-5 pt-[13px] pb-3.5 text-[13.5px] text-suave">{{ rodape }}</p>
    </div>

    <div class="flex flex-col gap-2.5 md:hidden">
      <p class="mb-0.5 text-[13.5px] text-suave">{{ rodape }}</p>
      <article v-for="alerta in alertas" :key="alerta.lote.codigo" class="rounded-[14px] border border-borda bg-white px-4 pt-3.5 pb-3 shadow-cartao">
        <h2 class="text-base leading-snug font-semibold">{{ alerta.linha.item.nome }}</h2>
        <p class="mt-0.5 text-[13px] text-suave">{{ alerta.linha.almoxarifado }}</p>
        <dl class="mt-2">
          <LinhaCartao rotulo="Lote">
            <span class="font-mono text-[13px] font-medium tracking-tight">{{ alerta.lote.codigo }}</span>
          </LinhaCartao>
          <LinhaCartao rotulo="Validade">
            <span class="block">{{ data(alerta.lote.validade) }}</span>
            <span class="block text-[13px] font-medium text-erro">{{ vencidoHa(alerta.dias) }}</span>
          </LinhaCartao>
          <LinhaCartao rotulo="Quantidade">
            <span class="font-semibold">{{ quantidade(alerta.lote.quantidade, alerta.linha.item.medida) }}</span>
          </LinhaCartao>
        </dl>
        <div class="mt-1.5 border-t border-borda-leve pt-3">
          <button type="button" class="botao botao-secundario w-full border-erro-borda text-erro-texto hover:border-erro hover:bg-erro-fundo" @click="emit('darBaixa', alerta)">
            <Icone nome="remover" :tamanho="16" class="text-erro" />
            Dar baixa
          </button>
        </div>
      </article>
    </div>
  </section>
</template>
