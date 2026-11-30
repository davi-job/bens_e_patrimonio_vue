<script setup>
import { computed } from 'vue'
import { quantidade } from '../../formatar.js'
import Icone from '../Icone.vue'
import PilulaAlerta from './PilulaAlerta.vue'
import LinhaCartao from './LinhaCartao.vue'
import AlertasVazio from './AlertasVazio.vue'

const props = defineProps({
  linhas: Array,
})

function proporcaoDoMinimo(linha) {
  return linha.quantidade / linha.item.minimo
}

const linhasOrdenadas = computed(() => {
  const copia = [...props.linhas]
  return copia.sort((a, b) => proporcaoDoMinimo(a) - proporcaoDoMinimo(b))
})

const rodape = computed(() => {
  let texto = props.linhas.length + ' itens no mínimo ou abaixo.'
  if (props.linhas.length === 1) {
    texto = '1 item no mínimo ou abaixo.'
  }
  return texto + ' “Comprar” leva o saldo até o nível de reposição do item.'
})

function comprar(linha) {
  return linha.item.reposicao - linha.quantidade
}

function linkDeEntrada(linha) {
  return {
    path: '/estoque/entrada',
    query: { item: linha.itemId, almoxarifado: linha.almoxarifado },
  }
}
</script>

<template>
  <AlertasVazio v-if="linhas.length === 0" texto="Nenhum item abaixo do mínimo." />

  <section v-else aria-label="Itens abaixo do estoque mínimo">
    <div class="hidden overflow-hidden rounded-2xl border border-borda bg-white md:block">
      <div class="overflow-x-auto">
        <table class="w-full text-[14.5px] tabular-nums">
          <thead>
            <tr class="sobretitulo border-b border-borda text-[10.5px] whitespace-nowrap">
              <th scope="col" class="pt-3.5 pr-2.5 pb-2.5 pl-5 text-left font-medium">Item</th>
              <th scope="col" class="px-2.5 pt-3.5 pb-2.5 text-right font-medium">Saldo</th>
              <th scope="col" class="px-2.5 pt-3.5 pb-2.5 text-right font-medium">Repor</th>
              <th scope="col" class="px-2.5 pt-3.5 pb-2.5 text-left font-medium">Situação</th>
              <th scope="col" class="w-px pt-3.5 pr-3 pb-2.5 pl-2.5"><span class="sr-only">Ações</span></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="linha in linhasOrdenadas" :key="linha.id" class="border-t border-borda-leve transition-colors first:border-t-0 hover:bg-fundo-tabela">
              <th scope="row" class="min-w-32 py-3 pr-2.5 pl-5 text-left font-semibold">
                {{ linha.item.nome }}
                <span class="mt-0.5 block text-[13px] font-normal text-suave">{{ linha.almoxarifado }}</span>
              </th>
              <td class="px-2.5 py-3 text-right whitespace-nowrap">
                <span class="block font-semibold text-atencao-texto">{{ quantidade(linha.quantidade, linha.item.medida) }}</span>
                <span class="mt-0.5 block text-[13px] text-suave">mínimo {{ quantidade(linha.item.minimo, linha.item.medida) }}</span>
              </td>
              <td class="px-2.5 py-3 text-right whitespace-nowrap">
                <span class="block font-semibold text-primaria">Comprar {{ quantidade(comprar(linha), linha.item.medida) }}</span>
                <span class="mt-0.5 block text-[13px] text-suave">para chegar a {{ quantidade(linha.item.reposicao, linha.item.medida) }}</span>
              </td>
              <td class="px-2.5 py-3">
                <PilulaAlerta icone="atencao" texto="Abaixo do mínimo" />
              </td>
              <td class="py-3 pr-3 pl-2.5 text-right">
                <RouterLink :to="linkDeEntrada(linha)" class="botao botao-secundario w-10 px-0 text-sm xl:w-auto xl:px-4" :aria-label="'Registrar entrada de ' + linha.item.nome">
                  <Icone nome="entrada" :tamanho="16" class="text-primaria" />
                  <span class="hidden xl:inline">Registrar entrada</span>
                </RouterLink>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="border-t border-borda bg-fundo-tabela px-5 pt-[13px] pb-3.5 text-[13.5px] text-suave">{{ rodape }}</p>
    </div>

    <div class="flex flex-col gap-2.5 md:hidden">
      <p class="mb-0.5 text-[13.5px] text-suave">{{ rodape }}</p>
      <article v-for="linha in linhasOrdenadas" :key="linha.id" class="rounded-[14px] border border-borda bg-white px-4 pt-3.5 pb-3 shadow-cartao">
        <div class="flex items-start justify-between gap-3">
          <div class="min-w-0">
            <h2 class="text-base leading-snug font-semibold">{{ linha.item.nome }}</h2>
            <p class="mt-0.5 text-[13px] text-suave">{{ linha.almoxarifado }}</p>
          </div>
          <PilulaAlerta icone="atencao" texto="Abaixo do mínimo" />
        </div>
        <dl class="mt-2">
          <LinhaCartao rotulo="Saldo">
            <span class="block font-semibold text-atencao-texto">{{ quantidade(linha.quantidade, linha.item.medida) }}</span>
            <span class="block text-[13px] text-suave">mínimo {{ quantidade(linha.item.minimo, linha.item.medida) }}</span>
          </LinhaCartao>
          <LinhaCartao rotulo="Repor">
            <span class="block font-semibold text-primaria">Comprar {{ quantidade(comprar(linha), linha.item.medida) }}</span>
            <span class="block text-[13px] text-suave">para chegar a {{ quantidade(linha.item.reposicao, linha.item.medida) }}</span>
          </LinhaCartao>
        </dl>
        <div class="mt-1.5 border-t border-borda-leve pt-3">
          <RouterLink :to="linkDeEntrada(linha)" class="botao botao-secundario w-full">
            <Icone nome="entrada" :tamanho="16" class="text-primaria" />
            Registrar entrada
          </RouterLink>
        </div>
      </article>
    </div>
  </section>
</template>
