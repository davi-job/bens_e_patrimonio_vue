<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { loja } from '../loja.js'
import { unidades, categoriasDeBens, situacoes } from '../dados.js'
import { dinheiro } from '../formatar.js'
import CabecalhoPagina from '../components/CabecalhoPagina.vue'
import Icone from '../components/Icone.vue'
import EtiquetaSituacao from '../components/EtiquetaSituacao.vue'
import NumeroPatrimonio from '../components/NumeroPatrimonio.vue'
import EtiquetaAtraso from '../components/bens/EtiquetaAtraso.vue'
import CartaoBem from '../components/bens/CartaoBem.vue'

const route = useRoute()
const router = useRouter()

const busca = ref('')
const unidade = ref('')
const categoria = ref('')
const situacao = ref('ativos')
const filtrosAbertos = ref(false)

function lerFiltrosDaRota() {
  busca.value = route.query.busca || ''
  unidade.value = ''
  categoria.value = ''
  situacao.value = 'ativos'
  if (unidades.some((item) => item.nome === route.query.unidade)) {
    unidade.value = route.query.unidade
  }
  if (categoriasDeBens.includes(route.query.categoria)) {
    categoria.value = route.query.categoria
  }
  if (route.query.situacao === 'todas' || situacoes[route.query.situacao]) {
    situacao.value = route.query.situacao
  }
}

function guardarFiltrosNaRota() {
  const query = {}
  if (busca.value) {
    query.busca = busca.value
  }
  if (unidade.value) {
    query.unidade = unidade.value
  }
  if (categoria.value) {
    query.categoria = categoria.value
  }
  if (situacao.value !== 'ativos') {
    query.situacao = situacao.value
  }
  router.replace({ path: '/bens', query })
}

lerFiltrosDaRota()

watch(() => route.query, lerFiltrosDaRota)

watch([busca, unidade, categoria, situacao], guardarFiltrosNaRota)

function simplificar(texto) {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

function combinaComBusca(bem, termo) {
  if (!termo) {
    return true
  }
  return simplificar(bem.numero).includes(termo) || simplificar(bem.descricao).includes(termo)
}

function combinaComSituacao(bem) {
  if (situacao.value === 'ativos') {
    return bem.situacao !== 'baixado'
  }
  if (situacao.value === 'todas') {
    return true
  }
  return bem.situacao === situacao.value
}

const bensFiltrados = computed(() => {
  const termo = simplificar(busca.value.trim())

  return loja.bens.filter((bem) => {
    if (!combinaComBusca(bem, termo)) {
      return false
    }
    if (unidade.value && bem.unidade !== unidade.value) {
      return false
    }
    if (categoria.value && bem.categoria !== categoria.value) {
      return false
    }
    return combinaComSituacao(bem)
  })
})

const valorTotal = computed(() => {
  let total = 0
  for (const bem of bensFiltrados.value) {
    total += bem.valor
  }
  return total
})

const textoQuantidade = computed(() => {
  if (bensFiltrados.value.length === 1) {
    return '1 bem'
  }
  return bensFiltrados.value.length + ' bens'
})

const filtrosExtrasEmUso = computed(() => {
  return unidade.value !== '' || categoria.value !== '' || situacao.value !== 'ativos'
})

const filtrosEmUso = computed(() => {
  return busca.value.trim() !== '' || filtrosExtrasEmUso.value
})

const tituloVazio = computed(() => {
  const termo = busca.value.trim()
  if (termo) {
    return 'Nenhum bem encontrado para "' + termo + '"'
  }
  return 'Nenhum bem encontrado'
})

function limparFiltros() {
  busca.value = ''
  unidade.value = ''
  categoria.value = ''
  situacao.value = 'ativos'
}
</script>

<template>
  <CabecalhoPagina
    :trilha="[{ texto: 'Patrimônio' }]"
    titulo="Bens"
    descricao="Bens permanentes de todas as unidades, cada um com o seu número de patrimônio. Abra a ficha pela descrição."
  >
    <template #acoes>
      <RouterLink to="/bens/nova" class="botao botao-primario h-11 w-full sm:h-10 sm:w-auto">
        <Icone nome="adicionar" :tamanho="18" />
        Registrar entrada de bem
      </RouterLink>
    </template>
  </CabecalhoPagina>

  <section aria-label="Bens" class="flex flex-col gap-3 sm:gap-0 sm:rounded-2xl sm:border sm:border-borda sm:bg-white">
    <form
      role="search"
      class="flex flex-col gap-3 sm:grid sm:grid-cols-2 sm:rounded-t-2xl sm:border-b sm:border-borda sm:bg-fundo-tabela sm:px-5 sm:py-4 xl:flex xl:flex-row xl:items-end"
      @submit.prevent
    >
      <div class="xl:min-w-48 xl:flex-1">
        <label for="bens-busca" class="rotulo">Buscar</label>
        <div class="relative">
          <Icone nome="buscar" :tamanho="18" class="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-icone" />
          <input id="bens-busca" v-model="busca" type="search" placeholder="Número ou descrição" class="campo pl-10" />
        </div>
      </div>

      <div class="rounded-xl border border-borda bg-white shadow-cartao sm:contents">
        <button
          type="button"
          class="flex h-[46px] w-full cursor-pointer items-center justify-between rounded-xl px-3.5 text-[14.5px] font-semibold sm:hidden"
          :aria-expanded="filtrosAbertos"
          @click="filtrosAbertos = !filtrosAbertos"
        >
          <span class="flex items-center gap-2.5">
            <Icone nome="filtros" :tamanho="18" class="text-medio" />
            Filtros
            <template v-if="filtrosExtrasEmUso">
              <span class="size-[7px] rounded-full bg-primaria ring-3 ring-primaria-clara"></span>
              <span class="sr-only">(em uso)</span>
            </template>
          </span>
          <Icone nome="abrir" :tamanho="18" class="text-medio transition-transform" :class="filtrosAbertos ? 'rotate-180' : ''" />
        </button>

        <div :class="filtrosAbertos ? 'flex' : 'hidden'" class="flex-col gap-3 px-3.5 pt-1 pb-3.5 sm:contents">
          <div class="xl:w-36">
            <label for="bens-unidade" class="rotulo">Unidade</label>
            <div class="relative">
              <select id="bens-unidade" v-model="unidade" class="campo cursor-pointer appearance-none truncate pr-9">
                <option value="">Todas</option>
                <option v-for="item in unidades" :key="item.nome" :value="item.nome">{{ item.nome }}</option>
              </select>
              <Icone nome="abrir" :tamanho="16" class="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-medio" />
            </div>
          </div>

          <div class="xl:w-36">
            <label for="bens-categoria" class="rotulo">Categoria</label>
            <div class="relative">
              <select id="bens-categoria" v-model="categoria" class="campo cursor-pointer appearance-none truncate pr-9">
                <option value="">Todas</option>
                <option v-for="item in categoriasDeBens" :key="item" :value="item">{{ item }}</option>
              </select>
              <Icone nome="abrir" :tamanho="16" class="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-medio" />
            </div>
          </div>

          <div class="xl:w-52">
            <label for="bens-situacao" class="rotulo">Situação</label>
            <div class="relative">
              <select id="bens-situacao" v-model="situacao" class="campo cursor-pointer appearance-none truncate pr-9">
                <option value="ativos">Ativos (sem baixados)</option>
                <option value="todas">Todas</option>
                <option v-for="(nome, chave) in situacoes" :key="chave" :value="chave">{{ nome }}</option>
              </select>
              <Icone nome="abrir" :tamanho="16" class="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-medio" />
            </div>
          </div>
        </div>
      </div>

      <button
        v-if="filtrosEmUso"
        type="button"
        class="botao h-11 self-end px-3 text-primaria hover:bg-fundo hover:text-primaria-escura sm:col-span-2 sm:justify-self-start xl:shrink-0"
        @click="limparFiltros"
      >
        <Icone nome="fechar" :tamanho="16" />
        <span>Limpar <span class="xl:sr-only">filtros</span></span>
      </button>
    </form>

    <template v-if="bensFiltrados.length > 0">
      <p class="text-[13.5px] text-suave tabular-nums sm:order-last sm:rounded-b-2xl sm:border-t sm:border-borda sm:bg-fundo-tabela sm:px-5 sm:pt-[13px] sm:pb-3.5">
        <strong class="font-semibold text-tinta">{{ textoQuantidade }}</strong> · {{ dinheiro(valorTotal) }}
      </p>

      <div class="hidden overflow-x-auto sm:block">
        <table class="w-full text-[14.5px] tabular-nums">
          <thead>
            <tr class="border-b border-borda text-left">
              <th scope="col" class="sobretitulo text-[10.5px] pt-3.5 pr-2.5 pb-2.5 pl-5 whitespace-nowrap">Descrição</th>
              <th scope="col" class="sobretitulo text-[10.5px] px-2.5 pt-3.5 pb-2.5 whitespace-nowrap">Local</th>
              <th scope="col" class="sobretitulo text-[10.5px] px-2.5 pt-3.5 pb-2.5 whitespace-nowrap">Responsável</th>
              <th scope="col" class="sobretitulo text-[10.5px] px-2.5 pt-3.5 pb-2.5 whitespace-nowrap">Situação</th>
              <th scope="col" class="sobretitulo text-[10.5px] pt-3.5 pr-5 pb-2.5 pl-2.5 text-right whitespace-nowrap">Valor</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="bem in bensFiltrados"
              :key="bem.numero"
              class="border-t border-borda-leve transition-colors first:border-t-0 hover:bg-fundo-tabela"
            >
              <th scope="row" class="h-14 py-2.5 pr-2.5 pl-5 text-left font-normal">
                <RouterLink :to="'/bens/' + bem.numero" class="text-[15px] font-semibold text-primaria hover:underline">
                  {{ bem.descricao }}
                </RouterLink>
                <span class="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-suave">
                  <NumeroPatrimonio :numero="bem.numero" class="shrink-0 whitespace-nowrap" />
                  {{ bem.categoria }}
                </span>
              </th>
              <td class="p-2.5">
                {{ bem.local }}
                <span class="mt-0.5 block text-xs text-suave xl:whitespace-nowrap">{{ bem.unidade }}</span>
              </td>
              <td class="p-2.5">
                <span v-if="bem.responsavel">{{ bem.responsavel }}</span>
                <span v-else class="text-icone">—</span>
              </td>
              <td class="p-2.5">
                <div class="flex flex-col items-start gap-1.5">
                  <EtiquetaSituacao :situacao="bem.situacao" />
                  <EtiquetaAtraso :bem="bem" />
                </div>
              </td>
              <td class="py-2.5 pr-5 pl-2.5 text-right whitespace-nowrap">{{ dinheiro(bem.valor) }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <ul class="flex flex-col gap-2.5 sm:hidden">
        <CartaoBem v-for="bem in bensFiltrados" :key="bem.numero" :bem="bem" />
      </ul>
    </template>

    <div
      v-else
      class="flex flex-col items-center gap-2.5 rounded-2xl border border-borda bg-white px-6 pt-11 pb-12 text-center sm:border-0 sm:bg-transparent sm:px-8 sm:pt-14 sm:pb-15"
    >
      <span
        class="mb-2 flex size-[68px] items-center justify-center rounded-full border-[1.5px] border-dashed border-borda-campo bg-fundo-tabela text-suave ring-1 ring-borda-leve ring-offset-6 ring-offset-white"
      >
        <Icone nome="buscar" :tamanho="26" />
      </span>
      <p class="max-w-lg font-serif text-[26px] leading-[1.1] tracking-[-0.01em] text-balance sm:text-[28px]">{{ tituloVazio }}</p>
      <p class="max-w-sm text-[14.5px] text-suave">Confira o número ou a descrição, ou mude os filtros.</p>
      <button type="button" class="botao mt-2 px-3 text-primaria hover:bg-fundo hover:text-primaria-escura" @click="limparFiltros">
        Limpar filtros
      </button>
    </div>
  </section>
</template>
