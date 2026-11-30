<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { registrarEntradaMaterial } from '../loja.js'
import { almoxarifados, formas, projetos, doadores, itens, categoriasDeMaterial, medidas } from '../dados.js'
import { dinheiro, hoje } from '../formatar.js'
import CabecalhoPagina from '../components/CabecalhoPagina.vue'
import Aviso from '../components/Aviso.vue'
import Icone from '../components/Icone.vue'
import ErroCampo from '../components/entrada-material/ErroCampo.vue'

const route = useRoute()
const router = useRouter()

const trilha = [{ texto: 'Estoque', link: '/estoque' }, { texto: 'Entrada de material' }]
const bordaDeErro = 'border-erro ring-3 ring-erro-fundo'

const almoxarifado = ref('')
const forma = ref('')
const projeto = ref('')
const doador = ref('')
const linhas = ref([])
const tentouRegistrar = ref(false)

function novaLinha() {
  return { itemId: '', lote: '', validade: '', quantidade: '', valorUnitario: '' }
}

function comecarFormulario() {
  almoxarifado.value = 'Almoxarifado Central'
  if (almoxarifados.includes(route.query.almoxarifado)) {
    almoxarifado.value = route.query.almoxarifado
  }
  forma.value = ''
  projeto.value = ''
  doador.value = ''
  tentouRegistrar.value = false
  linhas.value = [novaLinha()]

  const itemDaRota = itens.find((item) => item.id === Number(route.query.item))
  if (itemDaRota) {
    linhas.value[0].itemId = itemDaRota.id
  }
}

comecarFormulario()

watch(() => route.query, comecarFormulario)

function itensDaCategoria(categoria) {
  return itens.filter((item) => item.categoria === categoria)
}

function itemDaLinha(linha) {
  return itens.find((item) => item.id === linha.itemId)
}

function controlaLote(linha) {
  const item = itemDaLinha(linha)
  return item && item.controlaLote
}

function naoControlaLote(linha) {
  const item = itemDaLinha(linha)
  return item && !item.controlaLote
}

function medidaDaLinha(linha) {
  const item = itemDaLinha(linha)
  return medidas[item.medida][1]
}

function numeroDaLinha(indice) {
  return String(indice + 1).padStart(2, '0')
}

function adicionarLinha() {
  linhas.value.push(novaLinha())
}

function removerLinha(indice) {
  linhas.value.splice(indice, 1)
}

function totalDaLinha(linha) {
  if (linha.quantidade === '' || linha.valorUnitario === '') {
    return null
  }
  if (Number(linha.quantidade) < 0 || Number(linha.valorUnitario) < 0) {
    return null
  }
  return Number(linha.quantidade) * Number(linha.valorUnitario)
}

function textoDoTotal(linha) {
  const total = totalDaLinha(linha)
  if (total === null) {
    return '—'
  }
  return dinheiro(total)
}

const totalDaEntrada = computed(() => {
  let soma = 0
  for (const linha of linhas.value) {
    const total = totalDaLinha(linha)
    if (total !== null) {
      soma += total
    }
  }
  return soma
})

const quantidadeDeItens = computed(() => {
  if (linhas.value.length === 1) {
    return '1 item'
  }
  return linhas.value.length + ' itens'
})

const rotuloDoValor = computed(() => {
  if (forma.value === 'doacao') {
    return 'Valor estimado'
  }
  return 'Valor unitário'
})

const errosDaOrigem = computed(() => {
  const erros = {}
  if (!tentouRegistrar.value) {
    return erros
  }
  if (!forma.value) {
    erros.forma = 'Escolha a forma de entrada.'
  }
  if (forma.value === 'compra_projeto' && !projeto.value) {
    erros.projeto = 'Escolha o projeto.'
  }
  if (forma.value === 'doacao' && !doador.value) {
    erros.doador = 'Escolha o doador.'
  }
  return erros
})

function errosDaLinha(linha) {
  const erros = {}
  if (!tentouRegistrar.value) {
    return erros
  }
  if (!itemDaLinha(linha)) {
    erros.item = 'Escolha o item.'
  }
  if (controlaLote(linha)) {
    if (!linha.lote) {
      erros.lote = 'Informe o lote.'
    }
    if (!linha.validade) {
      erros.validade = 'Informe a validade.'
    } else if (linha.validade < hoje()) {
      erros.validade = 'A validade já passou.'
    }
  }
  if (linha.quantidade === '') {
    erros.quantidade = 'Informe a quantidade.'
  } else if (Number(linha.quantidade) <= 0) {
    erros.quantidade = 'Deve ser maior que zero.'
  }
  if (linha.valorUnitario === '') {
    erros.valor = 'Informe o valor.'
  } else if (Number(linha.valorUnitario) <= 0) {
    erros.valor = 'Deve ser maior que zero.'
  }
  return erros
}

const errosDasLinhas = computed(() => linhas.value.map((linha) => errosDaLinha(linha)))

function temAlgumErro(erros) {
  return Object.keys(erros).length > 0
}

const temErros = computed(() => {
  if (temAlgumErro(errosDaOrigem.value)) {
    return true
  }
  return errosDasLinhas.value.some((erros) => temAlgumErro(erros))
})

function classesDaForma(chave) {
  if (forma.value === chave) {
    return 'border-primaria bg-primaria-clara ring-1 ring-primaria ring-inset'
  }
  if (errosDaOrigem.value.forma) {
    return 'bg-white ' + bordaDeErro
  }
  return 'border-borda-botao bg-white hover:border-borda-campo hover:bg-fundo-tabela'
}

function itemParaRegistrar(linha) {
  let lote = ''
  let validade = ''
  if (controlaLote(linha)) {
    lote = linha.lote
    validade = linha.validade
  }
  return {
    itemId: linha.itemId,
    lote,
    validade,
    quantidade: Number(linha.quantidade),
    valorUnitario: Number(linha.valorUnitario),
  }
}

function registrar() {
  tentouRegistrar.value = true
  if (temErros.value) {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    return
  }

  let projetoEscolhido = null
  if (forma.value === 'compra_projeto') {
    projetoEscolhido = projeto.value
  }
  let doadorEscolhido = null
  if (forma.value === 'doacao') {
    doadorEscolhido = doador.value
  }

  registrarEntradaMaterial({
    almoxarifado: almoxarifado.value,
    forma: forma.value,
    projeto: projetoEscolhido,
    doador: doadorEscolhido,
    itens: linhas.value.map((linha) => itemParaRegistrar(linha)),
  })
  router.push({ path: '/estoque', query: { registrada: 1 } })
}
</script>

<template>
  <CabecalhoPagina :trilha="trilha" titulo="Entrada de material" descricao="Registre compras e doações. Uma entrada pode ter vários itens." obrigatorios />

  <form class="rounded-2xl border border-borda bg-white" novalidate @submit.prevent="registrar">
    <div v-if="temErros" class="px-4 pt-6 sm:px-7 xl:px-8">
      <Aviso tipo="erro">Corrija os campos destacados.</Aviso>
    </div>

    <section class="flex flex-col gap-5 border-b border-borda-leve px-4 py-6 sm:p-7 xl:grid xl:grid-cols-[1fr_2.2fr] xl:gap-12 xl:p-8">
      <div>
        <p class="sobretitulo mb-2">01</p>
        <h2 class="font-serif text-[23px] leading-[1.15] tracking-[-0.01em] lg:text-2xl">Origem</h2>
      </div>

      <div class="flex flex-col gap-5">
        <div class="grid gap-5 sm:grid-cols-2">
          <div>
            <label for="almoxarifado" class="rotulo">Almoxarifado <span class="text-erro">*</span></label>
            <div class="relative">
              <select id="almoxarifado" v-model="almoxarifado" class="campo cursor-pointer appearance-none truncate pr-10">
                <option v-for="nome in almoxarifados" :key="nome" :value="nome">{{ nome }}</option>
              </select>
              <Icone nome="abrir" :tamanho="16" class="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-medio" />
            </div>
          </div>
        </div>

        <fieldset>
          <legend class="rotulo">Forma de entrada <span class="text-erro">*</span></legend>
          <div class="grid gap-2">
            <label
              v-for="(rotulo, chave) in formas"
              :key="chave"
              :for="'forma-' + chave"
              class="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border px-4 text-[14.5px] font-semibold"
              :class="classesDaForma(chave)"
            >
              <input :id="'forma-' + chave" v-model="forma" type="radio" name="forma" :value="chave" class="size-[18px] shrink-0 accent-primaria" />
              {{ rotulo }}
            </label>
          </div>
          <ErroCampo :texto="errosDaOrigem.forma" />
        </fieldset>

        <div v-if="forma === 'compra_projeto'" class="grid gap-5 sm:grid-cols-2">
          <div>
            <label for="projeto" class="rotulo">Projeto <span class="text-erro">*</span></label>
            <div class="relative">
              <select id="projeto" v-model="projeto" class="campo cursor-pointer appearance-none truncate pr-10" :class="errosDaOrigem.projeto ? bordaDeErro : ''">
                <option value="">Selecione o projeto</option>
                <option v-for="nome in projetos" :key="nome" :value="nome">{{ nome }}</option>
              </select>
              <Icone nome="abrir" :tamanho="16" class="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-medio" />
            </div>
            <ErroCampo :texto="errosDaOrigem.projeto" />
          </div>
        </div>

        <div v-if="forma === 'doacao'" class="grid gap-5 sm:grid-cols-2">
          <div>
            <label for="doador" class="rotulo">Doador <span class="text-erro">*</span></label>
            <div class="relative">
              <select id="doador" v-model="doador" class="campo cursor-pointer appearance-none truncate pr-10" :class="errosDaOrigem.doador ? bordaDeErro : ''">
                <option value="">Selecione o doador</option>
                <option v-for="nome in doadores" :key="nome" :value="nome">{{ nome }}</option>
              </select>
              <Icone nome="abrir" :tamanho="16" class="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-medio" />
            </div>
            <ErroCampo :texto="errosDaOrigem.doador" />
          </div>
        </div>
      </div>
    </section>

    <section class="px-4 py-6 sm:p-7 xl:p-8">
      <p class="sobretitulo mb-2">02</p>
      <h2 class="font-serif text-[23px] leading-[1.15] tracking-[-0.01em] lg:text-2xl">Itens</h2>
      <p v-if="forma === 'doacao'" class="mt-2 text-sm text-suave">Na doação, informe o valor de mercado estimado de cada unidade.</p>

      <ol class="mt-5 flex flex-col gap-3 xl:mt-2.5">
        <li
          v-for="(linha, indice) in linhas"
          :key="indice"
          class="flex flex-wrap items-center gap-x-4 gap-y-3.5 rounded-xl border p-3.5 sm:p-4 xl:flex-nowrap xl:items-start"
          :class="temAlgumErro(errosDasLinhas[indice]) ? 'border-erro-borda bg-erro-fundo/30' : 'border-borda bg-fundo-tabela'"
        >
          <span
            class="sobretitulo xl:mt-8.5 xl:flex xl:size-7 xl:shrink-0 xl:items-center xl:justify-center xl:rounded-full xl:border xl:border-borda-botao xl:bg-white xl:tracking-normal"
          >
            <span class="xl:hidden">Item </span>{{ numeroDaLinha(indice) }}
          </span>

          <div class="order-last grid w-full min-w-0 gap-3.5 sm:grid-cols-2 sm:gap-4 xl:order-none xl:flex-1 xl:grid-cols-4">
            <div class="sm:col-span-2">
              <label :for="'item-' + indice" class="rotulo">Item <span class="text-erro">*</span></label>
              <div class="relative">
                <select
                  :id="'item-' + indice"
                  v-model="linha.itemId"
                  class="campo cursor-pointer appearance-none truncate pr-10"
                  :class="errosDasLinhas[indice].item ? bordaDeErro : ''"
                >
                  <option value="">Selecione o item</option>
                  <optgroup v-for="categoria in categoriasDeMaterial" :key="categoria" :label="categoria">
                    <option v-for="item in itensDaCategoria(categoria)" :key="item.id" :value="item.id">{{ item.nome }}</option>
                  </optgroup>
                </select>
                <Icone nome="abrir" :tamanho="16" class="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-medio" />
              </div>
              <ErroCampo :texto="errosDasLinhas[indice].item" />
            </div>

            <template v-if="naoControlaLote(linha)">
              <p class="flex min-h-11 items-center rounded-xl border border-dashed border-borda-botao px-3.5 text-[13.5px] text-suave xl:mt-6.5">
                Não controla lote
              </p>
              <p class="hidden min-h-11 items-center rounded-xl border border-dashed border-borda-botao px-3.5 text-[13.5px] text-suave sm:flex xl:mt-6.5">
                <span aria-hidden="true">—</span>
                <span class="sr-only">Sem validade</span>
              </p>
            </template>

            <template v-else>
              <div>
                <label :for="'lote-' + indice" class="rotulo">Lote <span v-if="controlaLote(linha)" class="text-erro">*</span></label>
                <input
                  :id="'lote-' + indice"
                  v-model="linha.lote"
                  type="text"
                  maxlength="40"
                  autocomplete="off"
                  class="campo"
                  :class="errosDasLinhas[indice].lote ? bordaDeErro : ''"
                />
                <ErroCampo :texto="errosDasLinhas[indice].lote" />
              </div>

              <div>
                <label :for="'validade-' + indice" class="rotulo">Validade <span v-if="controlaLote(linha)" class="text-erro">*</span></label>
                <input
                  :id="'validade-' + indice"
                  v-model="linha.validade"
                  type="date"
                  :min="hoje()"
                  class="campo"
                  :class="errosDasLinhas[indice].validade ? bordaDeErro : ''"
                />
                <ErroCampo :texto="errosDasLinhas[indice].validade" />
              </div>
            </template>

            <div>
              <label :for="'quantidade-' + indice" class="rotulo">Quantidade <span class="text-erro">*</span></label>
              <div
                class="flex h-11 overflow-hidden rounded-xl border bg-white focus-within:border-primaria focus-within:outline-2 focus-within:outline-primaria/20"
                :class="errosDasLinhas[indice].quantidade ? bordaDeErro : 'border-borda-campo'"
              >
                <input
                  :id="'quantidade-' + indice"
                  v-model="linha.quantidade"
                  type="number"
                  min="0"
                  step="any"
                  placeholder="0"
                  class="w-full min-w-0 bg-transparent px-3.5 text-tinta outline-none placeholder:text-icone"
                />
                <span v-if="itemDaLinha(linha)" class="flex items-center border-l border-borda bg-fundo-tabela px-3 font-mono text-[12.5px] font-medium text-rotulo">
                  {{ medidaDaLinha(linha) }}
                </span>
              </div>
              <ErroCampo :texto="errosDasLinhas[indice].quantidade" />
            </div>

            <div>
              <label :for="'valor-' + indice" class="rotulo">{{ rotuloDoValor }} <span class="text-erro">*</span></label>
              <div
                class="flex h-11 overflow-hidden rounded-xl border bg-white focus-within:border-primaria focus-within:outline-2 focus-within:outline-primaria/20"
                :class="errosDasLinhas[indice].valor ? bordaDeErro : 'border-borda-campo'"
              >
                <span class="flex items-center border-r border-borda bg-fundo-tabela px-3 font-mono text-[12.5px] font-medium text-rotulo">R$</span>
                <input
                  :id="'valor-' + indice"
                  v-model="linha.valorUnitario"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0,00"
                  class="w-full min-w-0 bg-transparent px-3.5 text-tinta outline-none placeholder:text-icone"
                />
              </div>
              <ErroCampo :texto="errosDasLinhas[indice].valor" />
            </div>

            <div class="flex min-h-10 items-center gap-2.5 border-t border-borda pt-3 sm:col-span-2 xl:mt-6.5 xl:h-11 xl:border-t-0 xl:pt-0 xl:pl-2">
              <span class="sobretitulo">Total</span>
              <span class="mt-1.5 h-px min-w-4 flex-1 border-b border-dotted border-borda-campo"></span>
              <span class="text-base font-semibold tracking-tight whitespace-nowrap tabular-nums xl:text-[17px]">{{ textoDoTotal(linha) }}</span>
            </div>
          </div>

          <button
            type="button"
            class="-my-2 -mr-1.5 ml-auto flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-xl text-suave enabled:hover:bg-erro-fundo enabled:hover:text-erro disabled:cursor-not-allowed disabled:opacity-45 xl:my-0 xl:mt-7 xl:mr-0"
            aria-label="Remover item"
            :disabled="linhas.length === 1"
            @click="removerLinha(indice)"
          >
            <Icone nome="remover" :tamanho="18" />
          </button>
        </li>
      </ol>

      <button
        type="button"
        class="mt-5 flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-borda-campo font-semibold text-primaria transition-colors hover:border-primaria hover:bg-primaria-clara sm:h-[46px]"
        @click="adicionarLinha"
      >
        <Icone nome="adicionar" :tamanho="18" />
        Adicionar item
      </button>

      <div class="mt-5 ml-auto flex w-full max-w-[380px] items-center justify-between gap-4 border-t-[1.5px] border-tinta px-0.5 pt-3 pb-1 xl:mr-[73px]">
        <p class="sobretitulo">Total da entrada · {{ quantidadeDeItens }}</p>
        <p class="text-2xl font-semibold tracking-tight whitespace-nowrap tabular-nums">{{ dinheiro(totalDaEntrada) }}</p>
      </div>
    </section>

    <div class="flex flex-col-reverse gap-2.5 rounded-b-[15px] border-t border-borda bg-fundo-tabela p-4 sm:sticky sm:bottom-0 sm:z-10 sm:flex-row sm:items-center sm:px-7 sm:py-3.5 xl:px-8">
      <p class="text-[13.5px] text-suave sm:mr-auto">Saldo e custo médio de cada item são atualizados ao registrar.</p>
      <RouterLink to="/estoque" class="botao botao-secundario h-11 sm:h-10">Cancelar</RouterLink>
      <button type="submit" class="botao botao-primario h-11 sm:h-10">Registrar entrada</button>
    </div>
  </form>
</template>
