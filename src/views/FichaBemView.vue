<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { buscarBem } from '../loja.js'
import { situacoes, conservacoes, formas } from '../dados.js'
import { dinheiro, data, diasAte } from '../formatar.js'
import Icone from '../components/Icone.vue'
import Aviso from '../components/Aviso.vue'
import NumeroPatrimonio from '../components/NumeroPatrimonio.vue'
import EtiquetaSituacao from '../components/EtiquetaSituacao.vue'
import TituloSecao from '../components/ficha/TituloSecao.vue'
import LinhaDado from '../components/ficha/LinhaDado.vue'
import EtiquetaQr from '../components/ficha/EtiquetaQr.vue'
import LinhaDoTempo from '../components/ficha/LinhaDoTempo.vue'
import JanelaSituacao from '../components/ficha/JanelaSituacao.vue'

const route = useRoute()

const bem = computed(() => buscarBem(route.params.numero))

const janelaAberta = ref(false)
const situacaoSalva = ref('')
const campoFoto = ref(null)

const foraDaUnidade = computed(() => {
  return bem.value.situacao === 'emprestado' || bem.value.situacao === 'em_manutencao'
})

const baixado = computed(() => bem.value.situacao === 'baixado')

const diasDeAtraso = computed(() => {
  if (!foraDaUnidade.value || !bem.value.retornoPrevisto) {
    return 0
  }
  const dias = diasAte(bem.value.retornoPrevisto)
  if (dias >= 0) {
    return 0
  }
  return -dias
})

const textoAtraso = computed(() => {
  if (diasDeAtraso.value === 1) {
    return '1 dia'
  }
  return diasDeAtraso.value + ' dias'
})

const textoRegistros = computed(() => {
  const total = bem.value.historico.length
  if (total === 1) {
    return '1 registro'
  }
  return total + ' registros'
})

watch(
  () => route.params.numero,
  () => {
    janelaAberta.value = false
    situacaoSalva.value = ''
  },
)

function escolherFoto() {
  campoFoto.value.click()
}

function guardarFoto(evento) {
  const arquivo = evento.target.files[0]
  if (!arquivo) {
    return
  }
  bem.value.foto = URL.createObjectURL(arquivo)
}

function mostrarAviso(novaSituacao) {
  janelaAberta.value = false
  situacaoSalva.value = novaSituacao
}
</script>

<template>
  <section v-if="!bem" class="mx-auto max-w-lg py-16 text-center sm:py-24">
    <p class="sobretitulo">Nº {{ route.params.numero }}</p>
    <h1 class="mt-4 font-serif text-[40px] leading-none tracking-[-0.015em] sm:text-5xl">Bem não <em>encontrado</em></h1>
    <p class="mt-4 text-medio">Nenhum bem com o número {{ route.params.numero }}. Confira o número na etiqueta do bem, por exemplo 2024-000007.</p>
    <RouterLink to="/bens" class="botao botao-primario mt-8">
      <Icone nome="voltar" :tamanho="18" />
      Voltar para Bens
    </RouterLink>
  </section>

  <div v-else>
    <Aviso v-if="situacaoSalva" tipo="sucesso" class="mb-8">
      Situação alterada para <strong class="font-semibold">{{ situacoes[situacaoSalva] }}</strong>.
    </Aviso>

    <Aviso v-if="baixado" tipo="info" class="mb-8">
      <strong class="font-semibold">Bem baixado.</strong>
      Continua aqui para consulta, com todo o histórico, mas não aceita mudança de situação.
    </Aviso>

    <header class="mb-8 flex flex-col gap-3 lg:gap-3.5">
      <p class="sobretitulo flex items-center gap-2.5">
        <RouterLink to="/bens" class="flex items-center gap-1.5 py-1 text-suave hover:text-primaria">
          <Icone nome="voltar" :tamanho="16" class="-ml-0.5 sm:hidden" />
          Bens
        </RouterLink>
        <span class="hidden text-borda-campo sm:inline">/</span>
        <span class="hidden text-tinta sm:inline">{{ bem.numero }}</span>
      </p>

      <div class="grid gap-3 sm:gap-3.5 lg:grid-cols-[1fr_auto] lg:items-center lg:gap-x-6 lg:gap-y-[18px]">
        <div class="flex flex-wrap items-center gap-x-2.5 gap-y-2">
          <NumeroPatrimonio :numero="bem.numero" grande />
          <EtiquetaSituacao :situacao="bem.situacao" />
          <span v-if="diasDeAtraso > 0" class="inline-flex items-center gap-1.5 rounded-full bg-erro-fundo px-2.5 py-0.5 text-[13px] font-medium whitespace-nowrap text-erro-texto">
            <Icone nome="relogio" :tamanho="14" />
            Retorno atrasado · {{ textoAtraso }}
          </span>
        </div>

        <div v-if="!baixado" class="order-last mt-1 lg:order-none lg:mt-0">
          <button type="button" class="botao botao-secundario w-full sm:w-auto" @click="janelaAberta = true">
            <Icone nome="historico" :tamanho="18" class="hidden sm:block" />
            Alterar situação
          </button>
        </div>

        <h1 class="font-serif text-[32px] leading-[1.04] tracking-[-0.015em] text-balance wrap-break-word sm:text-4xl lg:col-span-2 lg:text-[44px] lg:leading-[1.02]">
          {{ bem.descricao }}
        </h1>

        <p class="-mt-1 text-suave sm:-mt-1.5 lg:col-span-2">{{ bem.categoria }}</p>
      </div>
    </header>

    <div class="flex flex-col gap-9 lg:grid lg:grid-cols-[1fr_296px] lg:items-start lg:gap-12 2xl:grid-cols-[1fr_360px]">
      <div class="flex min-w-0 flex-col gap-9">
        <section class="flex flex-col gap-3.5">
          <TituloSecao titulo="Onde está e como está" />

          <div class="flex flex-col gap-4 sm:grid sm:grid-cols-[176px_1fr] sm:items-start sm:gap-7">
            <div class="grid gap-3.5 sm:flex sm:flex-col sm:items-stretch sm:gap-2.5" :class="bem.foto ? '' : 'grid-cols-[112px_1fr] items-center'">
              <img v-if="bem.foto" :src="bem.foto" :alt="'Foto: ' + bem.descricao" class="aspect-4/3 w-full rounded-xl border border-borda bg-fundo-tabela object-cover" />
              <div
                v-else
                class="flex aspect-4/3 flex-col items-center justify-center gap-1.5 rounded-xl border-[1.5px] border-dashed border-borda-botao font-mono text-[10.5px] tracking-[0.08em] text-suave uppercase"
              >
                <Icone nome="foto" :tamanho="24" class="text-icone" />
                Sem foto
              </div>

              <template v-if="!baixado">
                <input ref="campoFoto" type="file" accept="image/*" capture="environment" class="hidden" @change="guardarFoto" />
                <button type="button" class="botao botao-secundario" @click="escolherFoto">
                  <Icone nome="camera" :tamanho="18" />
                  {{ bem.foto ? 'Trocar foto' : 'Adicionar foto' }}
                </button>
              </template>
            </div>

            <dl class="grid grid-cols-2 gap-x-4 sm:gap-x-7 lg:grid-cols-1 xl:grid-cols-2">
              <LinhaDado rotulo="Unidade">{{ bem.unidade }}</LinhaDado>
              <LinhaDado rotulo="Local">{{ bem.local }}</LinhaDado>
              <LinhaDado rotulo="Responsável">{{ bem.responsavel || '—' }}</LinhaDado>
              <LinhaDado rotulo="Estado de conservação">{{ conservacoes[bem.conservacao] }}</LinhaDado>
              <template v-if="foraDaUnidade">
                <LinhaDado :rotulo="bem.situacao === 'emprestado' ? 'Com quem está' : 'Onde está'">{{ bem.emprestadoPara || '—' }}</LinhaDado>
                <LinhaDado rotulo="Retorno previsto">
                  {{ data(bem.retornoPrevisto) }}
                  <span v-if="diasDeAtraso > 0" class="mt-0.5 flex items-center gap-1.5 text-sm font-medium text-erro">
                    <Icone nome="relogio" :tamanho="14" />
                    {{ textoAtraso }} de atraso
                  </span>
                </LinhaDado>
              </template>
            </dl>
          </div>
        </section>

        <section class="flex flex-col gap-3.5">
          <TituloSecao titulo="Aquisição" />

          <dl class="grid grid-cols-2 gap-x-4 sm:gap-x-7">
            <LinhaDado rotulo="Forma">{{ formas[bem.forma] }}</LinhaDado>
            <LinhaDado rotulo="Data de aquisição">{{ data(bem.dataAquisicao) }}</LinhaDado>
            <LinhaDado rotulo="Valor">{{ dinheiro(bem.valor) }}</LinhaDado>
            <LinhaDado rotulo="Nota fiscal">{{ bem.notaFiscal || '—' }}</LinhaDado>
            <LinhaDado rotulo="Fornecedor">{{ bem.fornecedor || '—' }}</LinhaDado>
            <LinhaDado v-if="bem.projeto" rotulo="Projeto">{{ bem.projeto }}</LinhaDado>
            <LinhaDado v-if="bem.doador" rotulo="Doador">{{ bem.doador }}</LinhaDado>
          </dl>
        </section>
      </div>

      <div class="flex min-w-0 flex-col gap-9">
        <section class="flex flex-col gap-3.5">
          <TituloSecao titulo="Etiqueta" detalhe="63,5 × 38,1 mm" />
          <EtiquetaQr :numero="bem.numero" :descricao="bem.descricao" :baixado="baixado" />
        </section>

        <section class="flex flex-col gap-3.5">
          <TituloSecao titulo="Histórico" :detalhe="textoRegistros" />
          <LinhaDoTempo :historico="bem.historico" />
          <p class="mt-1.5 flex items-start gap-2 border-t border-borda-leve pt-3 text-[13px] leading-[1.45] text-suave">
            <Icone nome="bloqueado" :tamanho="16" class="mt-px text-marca" />
            Histórico protegido: nenhum registro pode ser alterado ou apagado.
          </p>
        </section>
      </div>
    </div>

    <JanelaSituacao v-if="janelaAberta" :bem="bem" @fechar="janelaAberta = false" @salvo="mostrarAviso" />
  </div>
</template>
