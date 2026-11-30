<script setup>
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import { loja, calcularAlertas } from '../loja.js'
import { categoriasDeMaterial, almoxarifados } from '../dados.js'
import { dinheiro, dinheiroCurto, quantidade, diasAte } from '../formatar.js'
import CabecalhoPagina from '../components/CabecalhoPagina.vue'
import Indicador from '../components/Indicador.vue'
import Aviso from '../components/Aviso.vue'
import Icone from '../components/Icone.vue'
import MarcasSaldo from '../components/estoque/MarcasSaldo.vue'
import TabelaLotes from '../components/estoque/TabelaLotes.vue'
import CartaoSaldo from '../components/estoque/CartaoSaldo.vue'

const route = useRoute()

const busca = ref('')
const categoria = ref('')
const almoxarifado = ref('')
const lotesAbertos = ref([])

const alertas = computed(() => calcularAlertas())

function contar(total, singular, plural) {
  if (total === 1) {
    return '1 ' + singular
  }
  return total + ' ' + plural
}

function contarDiferentes(lista, campo) {
  const valores = lista.map((linha) => linha[campo])
  return new Set(valores).size
}

const valorEmEstoque = computed(() => {
  let total = 0
  for (const linha of loja.estoque) {
    total += linha.quantidade * linha.custoMedio
  }
  return total
})

const totalDeItens = computed(() => contarDiferentes(loja.estoque, 'itemId'))

const totalDeAlmoxarifados = computed(() => contarDiferentes(loja.estoque, 'almoxarifado'))

const detalheDosVencimentos = computed(() => {
  const vencendo = alertas.value.vencendo.length
  const vencidos = alertas.value.vencidos.length
  if (vencidos > 0 && vencendo > 0) {
    return 'Mais ' + contar(vencidos, 'lote já vencido', 'lotes já vencidos')
  }
  if (vencidos > 0) {
    return contar(vencidos, 'lote já vencido', 'lotes já vencidos')
  }
  if (vencendo > 0) {
    return 'Use estes lotes primeiro'
  }
  return 'Tudo em dia'
})

const tomDosVencimentos = computed(() => {
  if (alertas.value.vencendo.length > 0) {
    return 'atencao'
  }
  if (alertas.value.vencidos.length > 0) {
    return 'erro'
  }
  return 'normal'
})

function simplificar(texto) {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

function passaNosFiltros(linha) {
  const termo = simplificar(busca.value.trim())
  if (termo && !simplificar(linha.item.nome).includes(termo)) {
    return false
  }
  if (categoria.value && linha.item.categoria !== categoria.value) {
    return false
  }
  if (almoxarifado.value && linha.almoxarifado !== almoxarifado.value) {
    return false
  }
  return true
}

function compararPorNome(a, b) {
  if (a.item.nome === b.item.nome) {
    return a.almoxarifado.localeCompare(b.almoxarifado, 'pt-BR')
  }
  return a.item.nome.localeCompare(b.item.nome, 'pt-BR')
}

const linhas = computed(() => {
  const encontradas = loja.estoque.filter((linha) => passaNosFiltros(linha))
  return encontradas.sort(compararPorNome)
})

const itensNaLista = computed(() => contarDiferentes(linhas.value, 'itemId'))

const almoxarifadosNaLista = computed(() => contarDiferentes(linhas.value, 'almoxarifado'))

const linhasNoMinimo = computed(() => linhas.value.filter((linha) => abaixoDoMinimo(linha)).length)

function abaixoDoMinimo(linha) {
  return linha.quantidade <= linha.item.minimo
}

function quantidadeVencida(linha) {
  let total = 0
  for (const lote of linha.lotes) {
    if (lote.validade && diasAte(lote.validade) < 0) {
      total += lote.quantidade
    }
  }
  return total
}

function textoDisponiveis(linha) {
  const total = linha.quantidade - quantidadeVencida(linha)
  return contar(total, 'disponível', 'disponíveis')
}

function diasParaVencer(linha) {
  let menor = null
  for (const lote of linha.lotes) {
    if (!lote.validade) {
      continue
    }
    const dias = diasAte(lote.validade)
    if (dias >= 0 && dias <= 30 && (menor === null || dias < menor)) {
      menor = dias
    }
  }
  return menor
}

function temLotes(linha) {
  return linha.item.controlaLote && linha.lotes.length > 0
}

function estaAberto(id) {
  return lotesAbertos.value.includes(id)
}

function alternarLotes(id) {
  if (estaAberto(id)) {
    lotesAbertos.value = lotesAbertos.value.filter((aberto) => aberto !== id)
  } else {
    lotesAbertos.value.push(id)
  }
}

function textoDoBotaoDeLotes(linha) {
  if (estaAberto(linha.id)) {
    return 'Ocultar lotes'
  }
  return 'Ver ' + contar(linha.lotes.length, 'lote', 'lotes')
}

function limparFiltros() {
  busca.value = ''
  categoria.value = ''
  almoxarifado.value = ''
}
</script>

<template>
  <CabecalhoPagina
    :trilha="[{ texto: 'Almoxarifado' }]"
    titulo="Estoque"
    descricao="Quanto há de cada item em cada almoxarifado, com lotes, validades e custo médio. Itens no mínimo ou abaixo aparecem destacados."
  >
    <template #acoes>
      <RouterLink to="/estoque/alertas" class="botao botao-secundario flex-auto sm:flex-none">
        <Icone nome="alerta" :tamanho="18" />
        Alertas
      </RouterLink>
      <RouterLink to="/estoque/entrada" class="botao botao-primario flex-auto sm:flex-none">
        <Icone nome="entrada" :tamanho="18" />
        Registrar entrada
      </RouterLink>
    </template>
  </CabecalhoPagina>

  <Aviso v-if="route.query.registrada" tipo="sucesso" titulo="Entrada registrada" class="mb-6">
    Saldo e custo médio de cada item foram atualizados.
  </Aviso>

  <div class="mb-8 grid grid-cols-2 gap-px border-y border-borda border-t-tinta bg-borda xl:grid-cols-4">
    <Indicador
      rotulo="Valor em estoque"
      :valor="dinheiroCurto(valorEmEstoque)"
      :detalhe="dinheiro(valorEmEstoque) + ' pelo custo médio'"
    />
    <Indicador
      rotulo="Itens em estoque"
      :valor="totalDeItens"
      :detalhe="'em ' + contar(totalDeAlmoxarifados, 'almoxarifado', 'almoxarifados')"
    />
    <Indicador
      rotulo="Abaixo do mínimo"
      :valor="alertas.abaixoDoMinimo.length"
      :detalhe="alertas.abaixoDoMinimo.length > 0 ? 'Itens para repor' : 'Tudo em dia'"
      :tom="alertas.abaixoDoMinimo.length > 0 ? 'atencao' : 'normal'"
      link="/estoque/alertas"
    />
    <Indicador
      rotulo="Vencem em 30 dias"
      :valor="alertas.vencendo.length"
      :detalhe="detalheDosVencimentos"
      :tom="tomDosVencimentos"
      :link="{ path: '/estoque/alertas', query: { aba: 'vencendo' } }"
    />
  </div>

  <section
    class="flex flex-col gap-3 md:gap-0 md:overflow-hidden md:rounded-2xl md:border md:border-borda md:bg-white"
    aria-label="Saldo por item e almoxarifado"
  >
    <div
      class="grid grid-cols-2 gap-3 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,1fr)] md:border-b md:border-borda md:bg-fundo-tabela md:px-5 md:py-4"
      role="search"
    >
      <div class="col-span-2 md:col-span-1">
        <label for="estoque-busca" class="rotulo">Buscar item</label>
        <div class="relative">
          <Icone nome="buscar" :tamanho="18" class="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-icone" />
          <input id="estoque-busca" v-model="busca" type="search" class="campo pl-10" placeholder="Nome do item" />
        </div>
      </div>

      <div>
        <label for="estoque-categoria" class="rotulo">Categoria</label>
        <div class="relative">
          <select id="estoque-categoria" v-model="categoria" class="campo cursor-pointer appearance-none truncate pr-10">
            <option value="">Todas</option>
            <option v-for="opcao in categoriasDeMaterial" :key="opcao" :value="opcao">{{ opcao }}</option>
          </select>
          <Icone nome="abrir" :tamanho="18" class="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-medio" />
        </div>
      </div>

      <div>
        <label for="estoque-almoxarifado" class="rotulo">Almoxarifado</label>
        <div class="relative">
          <select id="estoque-almoxarifado" v-model="almoxarifado" class="campo cursor-pointer appearance-none truncate pr-10">
            <option value="">Todos</option>
            <option v-for="opcao in almoxarifados" :key="opcao" :value="opcao">{{ opcao }}</option>
          </select>
          <Icone nome="abrir" :tamanho="18" class="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-medio" />
        </div>
      </div>
    </div>

    <div
      v-if="linhas.length === 0"
      class="flex flex-col items-center gap-2.5 rounded-2xl border border-borda px-6 pt-11 pb-12 text-center md:rounded-none md:border-0 md:px-8 md:pt-14 md:pb-15"
    >
      <div
        class="mb-2 flex size-[68px] items-center justify-center rounded-full border-[1.5px] border-dashed border-borda-campo bg-fundo-tabela text-suave outline outline-offset-[6px] outline-borda-leve"
      >
        <Icone nome="buscar" :tamanho="26" />
      </div>
      <h2 class="max-w-lg font-serif text-[26px] leading-tight text-balance md:text-[28px]">
        <template v-if="busca">Nenhum saldo encontrado para “{{ busca }}”</template>
        <template v-else>Nenhum saldo encontrado</template>
      </h2>
      <p class="max-w-sm text-[14.5px] text-suave">Confira a grafia, procure por outra palavra do item ou mude os filtros.</p>
      <button type="button" class="botao botao-secundario mt-2" @click="limparFiltros">Limpar filtros</button>
    </div>

    <div v-if="linhas.length > 0" class="hidden overflow-x-auto md:block">
      <table class="w-full text-[14.5px] tabular-nums">
        <thead>
          <tr class="border-b border-borda">
            <th scope="col" class="sobretitulo pt-3.5 pr-2.5 pb-2.5 pl-5 text-left text-[10.5px] whitespace-nowrap">Item</th>
            <th scope="col" class="sobretitulo px-2.5 pt-3.5 pb-2.5 text-left text-[10.5px] whitespace-nowrap">Almoxarifado</th>
            <th scope="col" class="sobretitulo px-2.5 pt-3.5 pb-2.5 text-right text-[10.5px] whitespace-nowrap">Saldo</th>
            <th scope="col" class="px-2.5 pt-3.5 pb-2.5"><span class="sr-only">Situação</span></th>
            <th scope="col" class="sobretitulo pt-3.5 pr-5 pb-2.5 pl-2.5 text-right text-[10.5px] whitespace-nowrap">Custo médio</th>
          </tr>
        </thead>
        <tbody>
          <template v-for="(linha, indice) in linhas" :key="linha.id">
            <tr
              class="transition-colors"
              :class="[
                indice > 0 ? 'border-t' : '',
                abaixoDoMinimo(linha) ? 'border-atencao-etiqueta bg-atencao-fundo' : 'border-borda-leve hover:bg-fundo-tabela',
              ]"
            >
              <th scope="row" class="h-14 min-w-40 py-2.5 pr-2.5 pl-5 text-left align-middle font-normal xl:min-w-[270px]">
                <span class="block text-[15px] leading-snug font-semibold text-balance text-tinta">{{ linha.item.nome }}</span>
                <span class="mt-0.5 flex flex-wrap items-center gap-x-2.5 text-[13px] text-suave">
                  <span>
                    {{ linha.item.categoria }}
                    <template v-if="linha.item.controlaLote && linha.lotes.length === 0"> · sem lotes em estoque</template>
                  </span>
                  <button
                    v-if="temLotes(linha)"
                    type="button"
                    class="inline-flex min-h-6 cursor-pointer items-center gap-1 rounded-full pr-[9px] pl-1.5 text-[12.5px] font-semibold whitespace-nowrap transition-colors hover:bg-primaria-clara hover:text-primaria-escura"
                    :class="estaAberto(linha.id) ? 'bg-primaria-clara text-primaria-escura' : 'text-primaria'"
                    :aria-expanded="estaAberto(linha.id)"
                    @click="alternarLotes(linha.id)"
                  >
                    <Icone
                      nome="abrir"
                      :tamanho="14"
                      class="transition-transform duration-200"
                      :class="estaAberto(linha.id) ? 'rotate-180' : ''"
                    />
                    {{ textoDoBotaoDeLotes(linha) }}
                  </button>
                </span>
              </th>
              <td class="px-2.5 py-2.5 align-middle text-sm text-medio">{{ linha.almoxarifado }}</td>
              <td class="px-2.5 py-2.5 text-right align-middle">
                <span
                  class="block text-[15px] font-semibold whitespace-nowrap"
                  :class="abaixoDoMinimo(linha) ? 'text-atencao-texto' : 'text-tinta'"
                >
                  {{ quantidade(linha.quantidade, linha.item.medida) }}
                </span>
                <span v-if="quantidadeVencida(linha) > 0" class="mt-0.5 block text-[13px] font-semibold whitespace-nowrap text-erro-texto">
                  {{ textoDisponiveis(linha) }}
                </span>
                <span class="mt-0.5 block font-mono text-[11.5px] whitespace-nowrap text-rotulo">
                  mín. {{ quantidade(linha.item.minimo, linha.item.medida) }}
                </span>
              </td>
              <td class="px-2.5 py-2.5 align-middle">
                <MarcasSaldo
                  :abaixo-do-minimo="abaixoDoMinimo(linha)"
                  :quantidade-vencida="quantidadeVencida(linha)"
                  :vence-em-dias="diasParaVencer(linha)"
                />
              </td>
              <td class="py-2.5 pr-5 pl-2.5 text-right align-middle whitespace-nowrap">{{ dinheiro(linha.custoMedio) }}</td>
            </tr>
            <tr v-if="temLotes(linha) && estaAberto(linha.id)" class="border-t border-borda-leve bg-fundo-tabela">
              <td colspan="3" class="pt-3 pr-2.5 pb-2 pl-5">
                <div class="border-l-2 border-primaria-media pl-4">
                  <TabelaLotes :lotes="linha.lotes" :medida="linha.item.medida" />
                </div>
              </td>
              <td colspan="2"></td>
            </tr>
          </template>
        </tbody>
      </table>
    </div>

    <div
      v-if="linhas.length > 0"
      class="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[13.5px] text-suave tabular-nums md:border-t md:border-borda md:bg-fundo-tabela md:px-5 md:pt-[13px] md:pb-3.5"
    >
      <span>{{ contar(itensNaLista, 'item', 'itens') }} em {{ contar(almoxarifadosNaLista, 'almoxarifado', 'almoxarifados') }}</span>
      <span v-if="linhasNoMinimo > 0" class="inline-flex items-center gap-2 font-medium text-atencao-texto">
        <span class="size-[7px] shrink-0 rounded-full bg-atencao"></span>
        {{ linhasNoMinimo }} no mínimo ou abaixo
      </span>
    </div>

    <ul v-if="linhas.length > 0" class="flex flex-col gap-2.5 md:hidden">
      <CartaoSaldo
        v-for="linha in linhas"
        :key="linha.id"
        :linha="linha"
        :abaixo-do-minimo="abaixoDoMinimo(linha)"
        :quantidade-vencida="quantidadeVencida(linha)"
        :vence-em-dias="diasParaVencer(linha)"
        :disponiveis="textoDisponiveis(linha)"
        :tem-lotes="temLotes(linha)"
        :texto-do-botao="textoDoBotaoDeLotes(linha)"
        :aberto="estaAberto(linha.id)"
        @alternar="alternarLotes(linha.id)"
      />
    </ul>
  </section>
</template>
