<script setup>
import { ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { registrarBem } from '../loja.js'
import { formas, conservacoes, unidades, pessoas, categoriasDeBens, projetos, doadores } from '../dados.js'
import { dinheiro, data, hoje } from '../formatar.js'
import CabecalhoPagina from '../components/CabecalhoPagina.vue'
import Icone from '../components/Icone.vue'
import Aviso from '../components/Aviso.vue'
import IndicadorEtapas from '../components/entrada-bem/IndicadorEtapas.vue'
import MensagemErro from '../components/entrada-bem/MensagemErro.vue'
import ResumoEtapas from '../components/entrada-bem/ResumoEtapas.vue'
import BlocoRevisao from '../components/entrada-bem/BlocoRevisao.vue'

const router = useRouter()

const trilha = [{ texto: 'Bens', link: '/bens' }, { texto: 'Entrada de bem' }]

const nomesDasEtapas = ['Aquisição', 'Identificação', 'Alocação', 'Revisão']

const opcoesDeForma = [
  { valor: 'compra_recurso_proprio', descricao: 'Paga com recursos da própria organização.' },
  { valor: 'compra_projeto', descricao: 'Paga com verba de um projeto ou parceria.' },
  { valor: 'doacao', descricao: 'Recebida sem custo, de um doador identificado ou anônimo.' },
]

const opcoesDeConservacao = ['bom', 'regular', 'ruim']

const opcoesDeSituacao = [
  { valor: 'em_uso', titulo: 'Em uso', descricao: 'Já está sendo usado no local.' },
  { valor: 'disponivel', titulo: 'Disponível', descricao: 'Guardado, pronto para ser usado.' },
]

const dicas = {
  1: 'Bens comprados com recurso de projeto entram na prestação de contas do projeto.',
  2: 'A descrição sai impressa na etiqueta, ao lado do QR. Diga o que é e o que o diferencia.',
  3: 'A lista de locais muda conforme a unidade escolhida.',
  4: 'O número de patrimônio nunca mais muda: ele identifica o bem na etiqueta, no inventário e nos relatórios.',
}

const etapa = ref(1)

const novo = reactive({
  forma: '',
  valor: '',
  dataAquisicao: hoje(),
  notaFiscal: '',
  fornecedor: '',
  projeto: '',
  doador: '',
  descricao: '',
  categoria: '',
  conservacao: 'bom',
  unidade: '',
  local: '',
  responsavel: '',
  situacao: 'em_uso',
})

const erros = ref({})

const ehDoacao = computed(() => novo.forma === 'doacao')

const ehCompra = computed(() => novo.forma === 'compra_recurso_proprio' || novo.forma === 'compra_projeto')

const destaqueDaAquisicao = computed(() => {
  if (novo.forma === 'compra_projeto') {
    return 'Compra com recurso do projeto ' + novo.projeto
  }
  if (ehDoacao.value) {
    return 'Doação de ' + novo.doador
  }
  return formas[novo.forma]
})

const locaisDaUnidade = computed(() => {
  const unidade = unidades.find((item) => item.nome === novo.unidade)
  if (!unidade) {
    return []
  }
  return unidade.locais
})

const revisaoAquisicao = computed(() => {
  const linhas = [{ rotulo: 'Forma', valor: formas[novo.forma] }]
  if (novo.forma === 'compra_projeto') {
    linhas.push({ rotulo: 'Projeto', valor: novo.projeto })
  }
  if (ehDoacao.value) {
    linhas.push({ rotulo: 'Doador', valor: novo.doador })
  }
  linhas.push({ rotulo: 'Data de aquisição', valor: data(novo.dataAquisicao) })
  if (ehDoacao.value) {
    linhas.push({ rotulo: 'Valor estimado', valor: dinheiro(Number(novo.valor)) })
  } else {
    linhas.push({ rotulo: 'Valor de aquisição', valor: dinheiro(Number(novo.valor)) })
    linhas.push({ rotulo: 'Nota fiscal', valor: novo.notaFiscal })
    linhas.push({ rotulo: 'Fornecedor', valor: novo.fornecedor || '—' })
  }
  return linhas
})

const revisaoIdentificacao = computed(() => [
  { rotulo: 'Descrição', valor: novo.descricao },
  { rotulo: 'Categoria', valor: novo.categoria },
  { rotulo: 'Estado de conservação', valor: conservacoes[novo.conservacao] },
])

const revisaoAlocacao = computed(() => [
  { rotulo: 'Unidade', valor: novo.unidade },
  { rotulo: 'Local', valor: novo.local },
  { rotulo: 'Responsável', valor: novo.responsavel || '—' },
  { rotulo: 'Situação inicial', situacao: novo.situacao },
])

function classeDoCartao(escolhido, temErro) {
  if (escolhido) {
    return 'border-primaria bg-primaria-clara ring-1 ring-primaria ring-inset'
  }
  if (temErro) {
    return 'border-erro bg-white ring-3 ring-erro-fundo'
  }
  return 'border-borda-botao bg-white hover:border-borda-campo hover:bg-fundo-tabela'
}

function classeDoCampo(nome) {
  if (erros.value[nome]) {
    return 'border-erro ring-3 ring-erro-fundo'
  }
  return ''
}

function validarAquisicao() {
  const novosErros = {}
  if (!novo.forma) {
    novosErros.forma = 'Escolha a forma de aquisição.'
    return novosErros
  }
  if (novo.forma === 'compra_projeto' && !novo.projeto) {
    novosErros.projeto = 'Escolha o projeto.'
  }
  if (ehDoacao.value && !novo.doador) {
    novosErros.doador = 'Escolha o doador.'
  }
  if (novo.valor === '') {
    novosErros.valor = 'Informe o valor.'
  } else if (novo.valor < 0) {
    novosErros.valor = 'Informe o valor: um número maior ou igual a zero.'
  }
  if (!novo.dataAquisicao) {
    novosErros.dataAquisicao = 'Informe a data de aquisição.'
  } else if (novo.dataAquisicao > hoje()) {
    novosErros.dataAquisicao = 'A data de aquisição não pode ser no futuro.'
  }
  if (ehCompra.value && !novo.notaFiscal.trim()) {
    novosErros.notaFiscal = 'Informe a nota fiscal.'
  }
  return novosErros
}

function validarIdentificacao() {
  const novosErros = {}
  if (!novo.descricao.trim()) {
    novosErros.descricao = 'Informe a descrição do bem.'
  }
  if (!novo.categoria) {
    novosErros.categoria = 'Escolha a categoria.'
  }
  return novosErros
}

function validarAlocacao() {
  const novosErros = {}
  if (!novo.unidade) {
    novosErros.unidade = 'Escolha a unidade.'
  } else if (!novo.local) {
    novosErros.local = 'Escolha o local.'
  }
  return novosErros
}

function validarEtapaAtual() {
  if (etapa.value === 1) {
    return validarAquisicao()
  }
  if (etapa.value === 2) {
    return validarIdentificacao()
  }
  return validarAlocacao()
}

function irParaEtapa(numero) {
  erros.value = {}
  etapa.value = numero
  window.scrollTo({ top: 0 })
}

function continuar() {
  if (etapa.value === 4) {
    confirmar()
    return
  }
  erros.value = validarEtapaAtual()
  if (Object.keys(erros.value).length === 0) {
    irParaEtapa(etapa.value + 1)
  }
}

function montarBem() {
  const bem = {
    ...novo,
    descricao: novo.descricao.trim(),
    valor: Number(novo.valor),
    projeto: null,
    doador: null,
    notaFiscal: null,
    fornecedor: null,
    responsavel: novo.responsavel || null,
  }
  if (novo.forma === 'compra_projeto') {
    bem.projeto = novo.projeto
  }
  if (ehDoacao.value) {
    bem.doador = novo.doador
  }
  if (ehCompra.value) {
    bem.notaFiscal = novo.notaFiscal.trim()
    bem.fornecedor = novo.fornecedor.trim() || null
  }
  return bem
}

function confirmar() {
  const numero = registrarBem(montarBem())
  router.push('/bens/' + numero)
}
</script>

<template>
  <CabecalhoPagina
    :trilha="trilha"
    titulo="Entrada de bem"
    descricao="Registre a origem, identifique o bem e diga onde ele fica. O número de patrimônio é gerado quando você confirmar."
    obrigatorios
  />

  <IndicadorEtapas :etapas="nomesDasEtapas" :atual="etapa" class="mb-6 lg:mb-7" />

  <div class="flex flex-col gap-5 lg:grid lg:grid-cols-[minmax(0,1fr)_clamp(280px,32%,360px)] lg:items-start lg:gap-8">
    <div class="flex min-w-0 flex-col gap-5 lg:gap-6">
      <div
        v-if="etapa === 2"
        class="flex flex-wrap items-start gap-x-3 gap-y-1 rounded-xl border border-primaria-media bg-primaria-clara px-4 py-3.5 text-[14.5px] text-primaria-escura"
      >
        <Icone nome="informacao" :tamanho="20" class="mt-px text-primaria" />
        <p class="min-w-[200px] flex-1">
          <strong class="font-semibold">{{ destaqueDaAquisicao }}</strong>, em {{ data(novo.dataAquisicao) }}, valor
          {{ ehDoacao ? 'estimado de' : 'de' }} {{ dinheiro(Number(novo.valor)) }}.
        </p>
        <button type="button" class="ml-auto font-semibold text-primaria hover:underline" @click="irParaEtapa(1)">
          Alterar<span class="sr-only"> aquisição</span>
        </button>
      </div>

      <form class="rounded-2xl border border-borda bg-white" novalidate @submit.prevent="continuar">
        <div class="divide-y divide-borda-leve">
          <template v-if="etapa === 1">
            <div class="px-4 py-6 sm:p-7">
              <fieldset>
                <legend class="mb-5 font-serif text-[23px] leading-[1.15] tracking-[-0.01em] lg:text-2xl">
                  Forma de aquisição <span class="text-erro">*</span>
                </legend>
                <div class="grid gap-2.5">
                  <label
                    v-for="opcao in opcoesDeForma"
                    :key="opcao.valor"
                    class="flex min-h-11 cursor-pointer items-start gap-3 rounded-xl border px-4 py-3.5 transition-colors"
                    :class="classeDoCartao(novo.forma === opcao.valor, erros.forma)"
                  >
                    <input
                      v-model="novo.forma"
                      type="radio"
                      name="forma"
                      :value="opcao.valor"
                      class="mt-px size-[18px] shrink-0 cursor-pointer accent-primaria"
                    />
                    <span class="flex min-w-0 flex-col gap-[3px]">
                      <span class="text-[14.5px] leading-snug font-semibold">{{ formas[opcao.valor] }}</span>
                      <span class="text-[13px] leading-[1.45] text-suave">{{ opcao.descricao }}</span>
                    </span>
                  </label>
                </div>
                <MensagemErro :texto="erros.forma" />
              </fieldset>
            </div>

            <div v-if="novo.forma" class="flex flex-col gap-[18px] px-4 py-6 sm:gap-5 sm:p-7">
              <h2 class="font-serif text-[23px] leading-[1.15] tracking-[-0.01em] lg:text-2xl">
                {{ ehDoacao ? 'Dados da doação' : 'Dados da compra' }}
              </h2>

              <div v-if="novo.forma === 'compra_projeto'">
                <label for="entrada-projeto" class="rotulo">Projeto <span class="text-erro">*</span></label>
                <div class="relative">
                  <select
                    id="entrada-projeto"
                    v-model="novo.projeto"
                    class="campo cursor-pointer appearance-none truncate pr-10"
                    :class="classeDoCampo('projeto')"
                  >
                    <option value="">Selecione o projeto</option>
                    <option v-for="projeto in projetos" :key="projeto" :value="projeto">{{ projeto }}</option>
                  </select>
                  <Icone nome="abrir" :tamanho="18" class="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-suave" />
                </div>
                <MensagemErro :texto="erros.projeto" />
              </div>

              <div v-if="ehDoacao">
                <label for="entrada-doador" class="rotulo">Doador <span class="text-erro">*</span></label>
                <div class="relative">
                  <select
                    id="entrada-doador"
                    v-model="novo.doador"
                    class="campo cursor-pointer appearance-none truncate pr-10"
                    :class="classeDoCampo('doador')"
                  >
                    <option value="">Selecione o doador</option>
                    <option v-for="doador in doadores" :key="doador" :value="doador">{{ doador }}</option>
                  </select>
                  <Icone nome="abrir" :tamanho="18" class="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-suave" />
                </div>
                <MensagemErro :texto="erros.doador" />
              </div>

              <div class="grid gap-x-5 gap-y-[18px] sm:grid-cols-2">
                <div>
                  <label for="entrada-valor" class="rotulo">
                    {{ ehDoacao ? 'Valor estimado' : 'Valor de aquisição' }}<span class="sr-only"> em reais</span> <span class="text-erro">*</span>
                  </label>
                  <div
                    class="flex h-11 overflow-hidden rounded-xl border bg-white focus-within:border-primaria focus-within:outline-2 focus-within:outline-primaria/20"
                    :class="erros.valor ? 'border-erro ring-3 ring-erro-fundo' : 'border-borda-campo'"
                  >
                    <span class="flex items-center border-r border-borda bg-fundo-tabela px-3.5 font-mono text-[12.5px] font-medium text-rotulo" aria-hidden="true">
                      R$
                    </span>
                    <input
                      id="entrada-valor"
                      v-model="novo.valor"
                      type="number"
                      min="0"
                      step="0.01"
                      inputmode="decimal"
                      placeholder="0,00"
                      class="min-w-0 flex-1 bg-transparent px-3.5 placeholder:text-icone focus:outline-none"
                    />
                  </div>
                  <p v-if="ehDoacao" class="mt-2 text-[13px] leading-snug text-suave">
                    Doação sem valor declarado entra com o valor de mercado estimado.
                  </p>
                  <MensagemErro :texto="erros.valor" />
                </div>

                <div>
                  <label for="entrada-data" class="rotulo">Data de aquisição <span class="text-erro">*</span></label>
                  <input
                    id="entrada-data"
                    v-model="novo.dataAquisicao"
                    type="date"
                    :max="hoje()"
                    class="campo"
                    :class="classeDoCampo('dataAquisicao')"
                  />
                  <MensagemErro :texto="erros.dataAquisicao" />
                </div>
              </div>

              <div v-if="ehCompra" class="grid gap-x-5 gap-y-[18px] sm:grid-cols-2">
                <div>
                  <label for="entrada-nota" class="rotulo">Nota fiscal <span class="text-erro">*</span></label>
                  <input
                    id="entrada-nota"
                    v-model="novo.notaFiscal"
                    type="text"
                    maxlength="60"
                    placeholder="Número da nota"
                    class="campo"
                    :class="classeDoCampo('notaFiscal')"
                  />
                  <MensagemErro :texto="erros.notaFiscal" />
                </div>

                <div>
                  <label for="entrada-fornecedor" class="rotulo">Fornecedor</label>
                  <input
                    id="entrada-fornecedor"
                    v-model="novo.fornecedor"
                    type="text"
                    maxlength="120"
                    placeholder="Nome de quem vendeu"
                    class="campo"
                  />
                </div>
              </div>
            </div>
          </template>

          <template v-if="etapa === 2">
            <div class="flex flex-col gap-[18px] px-4 py-6 sm:gap-5 sm:p-7">
              <h2 class="font-serif text-[23px] leading-[1.15] tracking-[-0.01em] lg:text-2xl">O que é o bem</h2>

              <div>
                <label for="entrada-descricao" class="rotulo">Descrição <span class="text-erro">*</span></label>
                <input
                  id="entrada-descricao"
                  v-model="novo.descricao"
                  type="text"
                  maxlength="200"
                  class="campo"
                  :class="classeDoCampo('descricao')"
                />
                <p class="mt-2 text-[13px] leading-snug text-suave">
                  Diga o que é e o que o diferencia: material, tamanho, cor, acessórios. Até 200 caracteres.
                </p>
                <MensagemErro :texto="erros.descricao" />
              </div>

              <div class="grid gap-x-5 sm:grid-cols-2">
                <div>
                  <label for="entrada-categoria" class="rotulo">Categoria <span class="text-erro">*</span></label>
                  <div class="relative">
                    <select
                      id="entrada-categoria"
                      v-model="novo.categoria"
                      class="campo cursor-pointer appearance-none truncate pr-10"
                      :class="classeDoCampo('categoria')"
                    >
                      <option value="">Selecione</option>
                      <option v-for="categoria in categoriasDeBens" :key="categoria" :value="categoria">{{ categoria }}</option>
                    </select>
                    <Icone nome="abrir" :tamanho="18" class="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-suave" />
                  </div>
                  <p class="mt-2 text-[13px] leading-snug text-suave">Só categorias de bens permanentes.</p>
                  <MensagemErro :texto="erros.categoria" />
                </div>
              </div>
            </div>

            <div class="px-4 py-6 sm:p-7">
              <fieldset>
                <legend class="mb-5 font-serif text-[23px] leading-[1.15] tracking-[-0.01em] lg:text-2xl">
                  Estado de conservação <span class="text-erro">*</span>
                </legend>
                <div class="flex flex-wrap gap-2 sm:gap-2.5">
                  <label
                    v-for="opcao in opcoesDeConservacao"
                    :key="opcao"
                    class="flex h-11 flex-auto cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 text-[14.5px] font-medium transition-colors sm:flex-none sm:gap-3 sm:px-4"
                    :class="classeDoCartao(novo.conservacao === opcao, false)"
                  >
                    <input
                      v-model="novo.conservacao"
                      type="radio"
                      name="conservacao"
                      :value="opcao"
                      class="size-[18px] shrink-0 cursor-pointer accent-primaria"
                    />
                    {{ conservacoes[opcao] }}
                  </label>
                </div>
              </fieldset>
            </div>
          </template>

          <template v-if="etapa === 3">
            <div class="flex flex-col gap-[18px] px-4 py-6 sm:gap-5 sm:p-7">
              <h2 class="font-serif text-[23px] leading-[1.15] tracking-[-0.01em] lg:text-2xl">Onde o bem fica</h2>

              <div class="grid gap-x-5 gap-y-[18px] sm:grid-cols-2">
                <div>
                  <label for="entrada-unidade" class="rotulo">Unidade <span class="text-erro">*</span></label>
                  <div class="relative">
                    <select
                      id="entrada-unidade"
                      v-model="novo.unidade"
                      class="campo cursor-pointer appearance-none truncate pr-10"
                      :class="classeDoCampo('unidade')"
                      @change="novo.local = ''"
                    >
                      <option value="">Selecione</option>
                      <option v-for="unidade in unidades" :key="unidade.nome" :value="unidade.nome">{{ unidade.nome }}</option>
                    </select>
                    <Icone nome="abrir" :tamanho="18" class="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-suave" />
                  </div>
                  <MensagemErro :texto="erros.unidade" />
                </div>

                <div>
                  <label for="entrada-local" class="rotulo">Local <span class="text-erro">*</span></label>
                  <div class="relative">
                    <select
                      id="entrada-local"
                      v-model="novo.local"
                      :disabled="!novo.unidade"
                      class="campo cursor-pointer appearance-none truncate pr-10 disabled:cursor-not-allowed disabled:border-borda-botao disabled:bg-fundo disabled:text-suave"
                      :class="classeDoCampo('local')"
                    >
                      <option value="">{{ novo.unidade ? 'Selecione' : 'Escolha a unidade antes' }}</option>
                      <option v-for="local in locaisDaUnidade" :key="local" :value="local">{{ local }}</option>
                    </select>
                    <Icone nome="abrir" :tamanho="18" class="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-suave" />
                  </div>
                  <p class="mt-2 text-[13px] leading-snug text-suave">A lista muda conforme a unidade.</p>
                  <MensagemErro :texto="erros.local" />
                </div>
              </div>
            </div>

            <div class="flex flex-col gap-[18px] px-4 py-6 sm:gap-5 sm:p-7">
              <h2 class="font-serif text-[23px] leading-[1.15] tracking-[-0.01em] lg:text-2xl">Quem responde por ele</h2>

              <div class="grid gap-x-5 sm:grid-cols-2">
                <div>
                  <label for="entrada-responsavel" class="rotulo">Responsável</label>
                  <div class="relative">
                    <select id="entrada-responsavel" v-model="novo.responsavel" class="campo cursor-pointer appearance-none truncate pr-10">
                      <option value="">Selecione</option>
                      <option v-for="pessoa in pessoas" :key="pessoa" :value="pessoa">{{ pessoa }}</option>
                    </select>
                    <Icone nome="abrir" :tamanho="18" class="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-suave" />
                  </div>
                </div>
              </div>
            </div>

            <div class="px-4 py-6 sm:p-7">
              <fieldset>
                <legend class="mb-5 font-serif text-[23px] leading-[1.15] tracking-[-0.01em] lg:text-2xl">
                  Situação inicial <span class="text-erro">*</span>
                </legend>
                <div class="grid gap-2.5 sm:grid-cols-2">
                  <label
                    v-for="opcao in opcoesDeSituacao"
                    :key="opcao.valor"
                    class="flex min-h-11 cursor-pointer items-start gap-3 rounded-xl border px-4 py-3.5 transition-colors"
                    :class="classeDoCartao(novo.situacao === opcao.valor, false)"
                  >
                    <input
                      v-model="novo.situacao"
                      type="radio"
                      name="situacao"
                      :value="opcao.valor"
                      class="mt-px size-[18px] shrink-0 cursor-pointer accent-primaria"
                    />
                    <span class="flex min-w-0 flex-col gap-[3px]">
                      <span class="text-[14.5px] leading-snug font-semibold">{{ opcao.titulo }}</span>
                      <span class="text-[13px] leading-[1.45] text-suave">{{ opcao.descricao }}</span>
                    </span>
                  </label>
                </div>
              </fieldset>
            </div>
          </template>

          <template v-if="etapa === 4">
            <BlocoRevisao titulo="Aquisição" :linhas="revisaoAquisicao" @alterar="irParaEtapa(1)" />
            <BlocoRevisao titulo="Identificação" :linhas="revisaoIdentificacao" @alterar="irParaEtapa(2)" />
            <BlocoRevisao titulo="Alocação" :linhas="revisaoAlocacao" @alterar="irParaEtapa(3)" />
            <div class="px-4 py-6 sm:p-7">
              <div class="flex gap-3 rounded-xl border border-primaria-media bg-primaria-clara px-4 py-3.5 text-[14.5px] text-primaria-escura">
                <Icone nome="informacao" :tamanho="20" class="mt-px shrink-0 text-primaria" />
                <p>Ao confirmar, o bem recebe o número de patrimônio e você já pode imprimir a etiqueta.</p>
              </div>
            </div>
          </template>
        </div>

        <div
          class="flex flex-col-reverse gap-2.5 rounded-b-[15px] border-t border-borda bg-fundo-tabela p-4 sm:sticky sm:bottom-0 sm:z-10 sm:flex-row sm:items-center sm:justify-end sm:px-7 sm:py-3.5"
        >
          <RouterLink
            to="/bens"
            class="botao min-h-11 sm:mr-auto sm:min-h-10"
            :class="etapa === 1 ? 'botao-secundario' : 'px-3 text-primaria hover:bg-fundo hover:text-primaria-escura'"
          >
            Cancelar entrada
          </RouterLink>
          <button v-if="etapa > 1" type="button" class="botao botao-secundario min-h-11 sm:min-h-10" @click="irParaEtapa(etapa - 1)">
            <Icone nome="voltar" :tamanho="18" />
            Voltar
          </button>
          <button type="submit" class="botao botao-primario min-h-11 sm:min-h-10">
            {{ etapa === 4 ? 'Confirmar entrada' : 'Continuar' }}
          </button>
        </div>
      </form>
    </div>

    <aside class="flex flex-col gap-3 lg:sticky lg:top-6" aria-label="Resumo da entrada">
      <ResumoEtapas :novo="novo" :etapa="etapa" />
      <Aviso tipo="info">{{ dicas[etapa] }}</Aviso>
    </aside>
  </div>
</template>
