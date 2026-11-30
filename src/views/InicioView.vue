<script setup>
import { computed } from 'vue'
import { loja, calcularAlertas } from '../loja.js'
import { unidades, almoxarifados, consumoMensal, pendencias, inventario, situacoes } from '../dados.js'
import { dinheiro, dinheiroCurto, quantidade } from '../formatar.js'
import Icone from '../components/Icone.vue'
import Indicador from '../components/Indicador.vue'
import Aviso from '../components/Aviso.vue'
import BlocoInicio from '../components/inicio/BlocoInicio.vue'
import GraficoColunas from '../components/inicio/GraficoColunas.vue'
import GraficoRosca from '../components/inicio/GraficoRosca.vue'

const nomesDosMeses = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']

const agora = new Date()
const mesAtual = nomesDosMeses[agora.getMonth()]
const anoAtual = agora.getFullYear()

const diaDaSemana = agora.toLocaleDateString('pt-BR', { weekday: 'long' })
const dataPorExtenso = agora.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })

function cumprimentar() {
  const hora = agora.getHours()
  if (hora < 12) {
    return 'Bom dia'
  }
  if (hora < 18) {
    return 'Boa tarde'
  }
  return 'Boa noite'
}

const cumprimento = cumprimentar()

const primeiroNome = computed(() => loja.usuario.nome.split(' ')[0])

const municipios = new Set(unidades.map((unidade) => unidade.municipio))
const descricao = 'Resumo de ' + mesAtual + ' de ' + anoAtual + ' · ' + unidades.length + ' unidades em ' + municipios.size + ' municípios'

function textoDeBens(numero) {
  if (numero === 1) {
    return '1 bem'
  }
  return numero + ' bens'
}

const bensAtivos = computed(() => loja.bens.filter((bem) => bem.situacao !== 'baixado'))

const bensBaixados = computed(() => loja.bens.length - bensAtivos.value.length)

const textoDosBaixados = computed(() => {
  if (bensBaixados.value === 1) {
    return '1 bem baixado'
  }
  return bensBaixados.value + ' bens baixados'
})

const valorDoPatrimonio = computed(() => bensAtivos.value.reduce((soma, bem) => soma + bem.valor, 0))

const valorDoEstoque = computed(() => loja.estoque.reduce((soma, linha) => soma + linha.quantidade * linha.custoMedio, 0))

const itensNoEstoque = computed(() => new Set(loja.estoque.map((linha) => linha.itemId)).size)

const consumoAtual = consumoMensal[consumoMensal.length - 1]
const consumoAnterior = consumoMensal[consumoMensal.length - 2]
const [reaisDoConsumo, centavosDoConsumo] = dinheiro(consumoAtual).split(',')

function textoDaVariacao() {
  const variacao = Math.round(((consumoAtual - consumoAnterior) / consumoAnterior) * 100)
  if (variacao < 0) {
    return '▼ ' + Math.abs(variacao) + '% vs. mês anterior'
  }
  return '▲ ' + variacao + '% vs. mês anterior'
}

const variacaoDoConsumo = textoDaVariacao()

function montarColunasDoConsumo() {
  const colunas = []
  for (let indice = 0; indice < consumoMensal.length; indice++) {
    const mesesAtras = consumoMensal.length - 1 - indice
    const mes = new Date(anoAtual, agora.getMonth() - mesesAtras, 1).getMonth()
    colunas.push({
      mes: nomesDosMeses[mes].slice(0, 3),
      valor: consumoMensal[indice],
      texto: dinheiroCurto(consumoMensal[indice]).replace('R$ ', ''),
      parcial: mesesAtras === 0,
    })
  }
  return colunas
}

const colunasDoConsumo = montarColunasDoConsumo()

const totalDoConsumo = consumoMensal.reduce((soma, valor) => soma + valor, 0)
const mediaDoConsumo = totalDoConsumo / consumoMensal.length
const resumoDoConsumo = 'Total no período ' + dinheiroCurto(totalDoConsumo) + ' · média ' + dinheiroCurto(mediaDoConsumo) + '/mês'

const coresDasSituacoes = {
  em_uso: { traco: 'stroke-primaria', ponto: 'bg-primaria' },
  disponivel: { traco: 'stroke-marca', ponto: 'bg-marca' },
  em_manutencao: { traco: 'stroke-manutencao', ponto: 'bg-manutencao' },
  emprestado: { traco: 'stroke-emprestado', ponto: 'bg-emprestado' },
  aguardando_baixa: { traco: 'stroke-erro', ponto: 'bg-erro' },
}

const fatiasDasSituacoes = computed(() => {
  const fatias = []
  for (const chave in coresDasSituacoes) {
    const bensNaSituacao = bensAtivos.value.filter((bem) => bem.situacao === chave)
    fatias.push({
      chave,
      rotulo: situacoes[chave],
      valor: bensNaSituacao.length,
      corDoTraco: coresDasSituacoes[chave].traco,
      corDoPonto: coresDasSituacoes[chave].ponto,
      link: { path: '/bens', query: { situacao: chave } },
    })
  }
  return fatias
})

const valoresPorUnidade = computed(() => {
  const lista = unidades.map((unidade) => {
    const bensDaUnidade = bensAtivos.value.filter((bem) => bem.unidade === unidade.nome)
    return {
      nome: unidade.nome,
      valor: bensDaUnidade.reduce((soma, bem) => soma + bem.valor, 0),
      quantidade: bensDaUnidade.length,
    }
  })
  lista.sort((a, b) => b.valor - a.valor)
  return lista
})

function larguraDaBarra(valor) {
  const maior = valoresPorUnidade.value[0].valor
  if (maior === 0) {
    return '0%'
  }
  return (valor / maior) * 100 + '%'
}

const coresDasPendencias = {
  atencao: 'bg-atencao-etiqueta text-atencao-texto',
  info: 'bg-primaria-clara text-primaria',
  erro: 'bg-erro-fundo text-erro',
}

const totalDePendencias = pendencias.length + 1

const progressoDoInventario = Math.round((inventario.conferidos / inventario.total) * 100)

const ultimasAtividades = computed(() => loja.atividades.slice(0, 6))

const coresDasAtividades = {
  documento: 'bg-fundo text-medio',
  requisicoes: 'bg-atencao-fundo text-atencao',
  atencao: 'bg-atencao-fundo text-atencao',
  saida: 'bg-primaria-clara text-primaria',
  entrada: 'bg-sucesso-fundo text-sucesso',
  historico: 'bg-primaria-clara text-primaria',
  remover: 'bg-erro-fundo text-erro',
}

const alertas = computed(() => calcularAlertas())

const detalheDosAlertas = computed(() => {
  if (alertas.value.total === 0) {
    return 'Tudo em dia'
  }
  const partes = []
  if (alertas.value.abaixoDoMinimo.length > 0) {
    partes.push(alertas.value.abaixoDoMinimo.length + ' no mínimo')
  }
  if (alertas.value.vencendo.length > 0) {
    partes.push(alertas.value.vencendo.length + ' vencendo')
  }
  if (alertas.value.vencidos.length === 1) {
    partes.push('1 vencido')
  }
  if (alertas.value.vencidos.length > 1) {
    partes.push(alertas.value.vencidos.length + ' vencidos')
  }
  return partes.join(' · ')
})

const tomDosAlertas = computed(() => {
  if (alertas.value.total === 0) {
    return 'normal'
  }
  return 'atencao'
})

function textoDoVencido(dias) {
  if (dias === -1) {
    return 'vencido ontem'
  }
  return 'vencido há ' + Math.abs(dias) + ' dias'
}

function textoDoVencimento(dias) {
  if (dias === 0) {
    return 'vence hoje'
  }
  if (dias === 1) {
    return 'vence amanhã'
  }
  return 'vence em ' + dias + ' dias'
}

function detalheDoLote(alerta) {
  return alerta.linha.almoxarifado + ' · lote ' + alerta.lote.codigo + ' · ' + quantidade(alerta.lote.quantidade, alerta.linha.item.medida)
}

const alertasVencidos = computed(() => {
  return alertas.value.vencidos.map((alerta) => ({
    tom: 'erro',
    icone: 'alerta',
    aba: 'vencidos',
    item: alerta.linha.item.nome,
    acao: textoDoVencido(alerta.dias),
    detalhe: detalheDoLote(alerta),
  }))
})

const alertasNoMinimo = computed(() => {
  const linhas = [...alertas.value.abaixoDoMinimo]
  linhas.sort((a, b) => a.quantidade / a.item.minimo - b.quantidade / b.item.minimo)
  return linhas.map((linha) => ({
    tom: 'atencao',
    icone: 'atencao',
    aba: 'minimo',
    item: linha.item.nome,
    acao: 'comprar ' + quantidade(linha.item.reposicao - linha.quantidade, linha.item.medida),
    detalhe: linha.almoxarifado + ' · saldo ' + quantidade(linha.quantidade, linha.item.medida) + ', mínimo ' + quantidade(linha.item.minimo, linha.item.medida),
  }))
})

const alertasVencendo = computed(() => {
  return alertas.value.vencendo.map((alerta) => ({
    tom: 'atencao',
    icone: 'calendario',
    aba: 'vencendo',
    item: alerta.linha.item.nome,
    acao: textoDoVencimento(alerta.dias),
    detalhe: detalheDoLote(alerta),
  }))
})

const listaDeAlertas = computed(() => {
  const vencidos = alertasVencidos.value
  const noMinimo = alertasNoMinimo.value
  const vencendo = alertasVencendo.value
  const lista = []
  const maior = Math.max(vencidos.length, noMinimo.length, vencendo.length)
  for (let indice = 0; indice < maior; indice++) {
    if (vencidos[indice]) {
      lista.push(vencidos[indice])
    }
    if (noMinimo[indice]) {
      lista.push(noMinimo[indice])
    }
    if (vencendo[indice]) {
      lista.push(vencendo[indice])
    }
  }
  return lista.slice(0, 5)
})

const textoDoLinkDeAlertas = computed(() => {
  if (alertas.value.total > listaDeAlertas.value.length) {
    return 'Ver os ' + alertas.value.total + ' alertas'
  }
  return 'Ver alertas'
})

function linkDaAba(aba) {
  return { path: '/estoque/alertas', query: { aba } }
}

const gruposDeAlertas = computed(() => {
  let rotuloDosVencidos = 'lotes vencidos'
  if (alertas.value.vencidos.length === 1) {
    rotuloDosVencidos = 'lote vencido'
  }
  return [
    { aba: 'minimo', numero: alertas.value.abaixoDoMinimo.length, rotulo: 'abaixo do mínimo', cor: 'text-atencao-texto' },
    { aba: 'vencendo', numero: alertas.value.vencendo.length, rotulo: 'vencem em 30 dias', cor: 'text-atencao-texto' },
    { aba: 'vencidos', numero: alertas.value.vencidos.length, rotulo: rotuloDosVencidos, cor: 'text-erro-texto' },
  ]
})

const coresDosAlertas = {
  erro: { icone: 'bg-erro-fundo text-erro inset-ring-erro-borda', acao: 'text-erro-texto' },
  atencao: { icone: 'bg-atencao-fundo text-atencao inset-ring-atencao-borda', acao: 'text-atencao-texto' },
}
</script>

<template>
  <div class="text-pretty">
    <header class="mb-8 flex flex-col gap-3 lg:gap-3.5">
      <p class="sobretitulo py-1">{{ diaDaSemana }} · {{ dataPorExtenso }}</p>
      <div class="flex flex-col gap-5 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between sm:gap-x-8 sm:gap-y-4.5">
        <div class="flex min-w-0 flex-col gap-2.5 lg:gap-3">
          <h1 class="font-serif text-[40px] leading-none tracking-[-0.02em] sm:text-5xl lg:text-[56px] lg:tracking-tight">
            {{ cumprimento }}, <em class="text-primaria">{{ primeiroNome }}</em>.
          </h1>
          <p class="text-[15.5px] leading-normal text-suave">{{ descricao }}</p>
        </div>
        <div class="flex flex-col gap-2 sm:flex-row sm:gap-2.5">
          <RouterLink to="/estoque" class="botao botao-secundario">
            <Icone nome="estoque" :tamanho="18" />
            Ver estoque
          </RouterLink>
          <RouterLink to="/bens/nova" class="botao botao-primario order-first sm:order-none">
            <Icone nome="adicionar" :tamanho="18" />
            Registrar entrada de bem
          </RouterLink>
        </div>
      </div>
    </header>

    <section aria-label="Indicadores" class="mb-10 grid grid-cols-2 gap-px border-y border-borda border-t-tinta bg-borda sm:mb-12 xl:grid-cols-4">
      <Indicador rotulo="Patrimônio" :valor="dinheiroCurto(valorDoPatrimonio)" :detalhe="textoDeBens(bensAtivos.length) + ' ativos'" link="/bens" />
      <Indicador
        rotulo="Estoque"
        :valor="dinheiroCurto(valorDoEstoque)"
        :detalhe="itensNoEstoque + ' itens em ' + almoxarifados.length + ' almoxarifados'"
        link="/estoque"
      />
      <Indicador :rotulo="'Consumo em ' + mesAtual" :detalhe="variacaoDoConsumo">
        {{ reaisDoConsumo }}<span class="text-suave">,{{ centavosDoConsumo }}</span>
      </Indicador>
      <Indicador
        rotulo="Alertas de estoque"
        :valor="alertas.total"
        :detalhe="detalheDosAlertas"
        :tom="tomDosAlertas"
        link="/estoque/alertas"
      />
    </section>

    <div class="grid gap-10 sm:gap-12 lg:grid-cols-2 xl:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
      <BlocoInicio class="order-4 lg:order-none" sobretitulo="Últimos 6 meses" titulo="Consumo de material">
        <GraficoColunas :colunas="colunasDoConsumo" />
        <p class="mt-auto text-[13px] leading-snug text-suave">{{ resumoDoConsumo }}</p>
      </BlocoInicio>

      <BlocoInicio class="order-3 lg:order-none" sobretitulo="Patrimônio ativo" titulo="Bens por situação" link="/bens" texto-do-link="Ver bens">
        <GraficoRosca :fatias="fatiasDasSituacoes" :total="bensAtivos.length" rotulo-do-centro="ativos" />
        <p v-if="bensBaixados > 0" class="mt-auto text-[13px] leading-snug text-suave">
          <RouterLink :to="{ path: '/bens', query: { situacao: 'baixado' } }" class="text-primaria underline underline-offset-2 hover:text-primaria-escura">
            {{ textoDosBaixados }}
          </RouterLink>
          fora da conta
        </p>
      </BlocoInicio>

      <BlocoInicio class="order-5 lg:order-none" sobretitulo="Valor dos bens ativos" titulo="Patrimônio por unidade">
        <ul>
          <li v-for="unidade in valoresPorUnidade" :key="unidade.nome" class="border-t border-borda-leve first:border-t-0">
            <RouterLink
              :to="{ path: '/bens', query: { unidade: unidade.nome } }"
              class="group -mx-2 flex flex-col gap-2 rounded-lg px-2 pt-2.5 pb-3 hover:bg-fundo-tabela"
            >
              <span class="flex items-center justify-between gap-3">
                <span class="min-w-0 text-sm leading-snug font-medium text-primaria group-hover:underline">{{ unidade.nome }}</span>
                <span class="font-mono text-[13px] font-medium tracking-tight whitespace-nowrap text-tinta">
                  {{ dinheiroCurto(unidade.valor) }}
                  <span class="inline-block min-w-[4.3em] text-right text-xs font-normal text-rotulo">{{ textoDeBens(unidade.quantidade) }}</span>
                </span>
              </span>
              <span class="h-1.5 overflow-hidden rounded-full bg-fundo">
                <span class="block h-full rounded-full bg-primaria" :style="{ width: larguraDaBarra(unidade.valor) }"></span>
              </span>
            </RouterLink>
          </li>
        </ul>
      </BlocoInicio>

      <BlocoInicio class="order-1 lg:order-none" :sobretitulo="totalDePendencias + ' em aberto'" titulo="Pendências">
        <ul>
          <li v-for="pendencia in pendencias" :key="pendencia.titulo" class="flex gap-3.5 border-t border-borda-leve py-3.5 first:border-t-0 first:pt-0.5">
            <span class="flex size-9 shrink-0 items-center justify-center rounded-[10px] font-semibold" :class="coresDasPendencias[pendencia.tom]">
              {{ pendencia.quantidade }}
            </span>
            <div class="min-w-0">
              <p class="text-[14.5px] leading-snug font-semibold">{{ pendencia.titulo }}</p>
              <p class="mt-0.5 text-[13px] leading-snug text-suave">{{ pendencia.detalhe }}</p>
            </div>
          </li>
          <li class="flex gap-3.5 border-t border-borda-leve pt-3.5">
            <span class="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-primaria-clara text-primaria">
              <Icone nome="inventario" :tamanho="18" />
            </span>
            <div class="min-w-0 flex-1">
              <p class="text-[14.5px] leading-snug font-semibold">Inventário nº {{ inventario.numero }} em andamento</p>
              <p class="mt-0.5 text-[13px] leading-snug text-suave">{{ inventario.unidade }}</p>
              <div class="mt-2.5 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 text-[13.5px]">
                <span class="font-semibold">{{ progressoDoInventario }}% conferido</span>
                <span class="font-mono text-xs tracking-tight text-suave">{{ inventario.conferidos }} de {{ inventario.total }} bens</span>
              </div>
              <div
                class="mt-2 h-1.5 overflow-hidden rounded-full bg-borda-leve"
                role="progressbar"
                aria-label="Bens conferidos"
                aria-valuemin="0"
                aria-valuemax="100"
                :aria-valuenow="progressoDoInventario"
              >
                <span class="block h-full rounded-full bg-marca" :style="{ width: progressoDoInventario + '%' }"></span>
              </div>
            </div>
          </li>
        </ul>
      </BlocoInicio>

      <BlocoInicio class="order-6 lg:order-none" sobretitulo="Histórico" titulo="Atividade recente">
        <ol>
          <li v-for="(atividade, indice) in ultimasAtividades" :key="indice" class="relative flex gap-3.5 pb-5 last:pb-0">
            <span v-if="indice < ultimasAtividades.length - 1" class="absolute top-[34px] bottom-1.5 left-[13.5px] w-px bg-borda"></span>
            <span class="flex size-7 shrink-0 items-center justify-center rounded-full inset-ring inset-ring-current/15" :class="coresDasAtividades[atividade.icone]">
              <Icone :nome="atividade.icone" :tamanho="15" />
            </span>
            <div class="grid min-w-0 flex-1 gap-1 pt-1 xl:grid-cols-[minmax(0,1fr)_auto] xl:items-baseline xl:gap-x-4">
              <p class="text-[14.5px] leading-snug font-semibold text-primaria">{{ atividade.titulo }}</p>
              <p class="text-sm leading-normal wrap-anywhere text-medio xl:col-span-2">{{ atividade.detalhe }}</p>
              <p class="text-[12.5px] leading-snug text-suave xl:col-start-2 xl:row-start-1 xl:text-right xl:whitespace-nowrap">
                <span class="font-mono text-[11.5px] font-medium tracking-tight text-medio">{{ atividade.quando }}</span>
                · {{ atividade.pessoa }}
              </p>
            </div>
          </li>
        </ol>
      </BlocoInicio>

      <BlocoInicio class="order-2 lg:order-none" sobretitulo="Estoque" titulo="Alertas de estoque" link="/estoque/alertas" :texto-do-link="textoDoLinkDeAlertas">
        <Aviso v-if="alertas.total === 0" tipo="sucesso" titulo="Tudo em dia.">
          Nenhum item abaixo do mínimo nem lote perto de vencer.
        </Aviso>

        <template v-else>
          <div class="grid grid-cols-3 divide-x divide-borda rounded-xl bg-fundo-tabela inset-ring inset-ring-borda-leve">
            <RouterLink
              v-for="grupo in gruposDeAlertas"
              :key="grupo.aba"
              :to="linkDaAba(grupo.aba)"
              class="group flex flex-col gap-0.5 px-3.5 pt-2.5 pb-3 text-suave first:rounded-l-xl last:rounded-r-xl hover:bg-fundo"
            >
              <span class="text-[22px] leading-tight font-semibold tracking-tight" :class="grupo.numero > 0 ? grupo.cor : 'text-tinta'">{{ grupo.numero }}</span>
              <span class="text-[12.5px] leading-[1.3] group-hover:text-primaria group-hover:underline group-hover:underline-offset-3">{{ grupo.rotulo }}</span>
            </RouterLink>
          </div>

          <ul class="-mt-1.5">
            <li v-for="alerta in listaDeAlertas" :key="alerta.item + alerta.detalhe" class="border-t border-borda-leve first:border-t-0">
              <RouterLink :to="linkDaAba(alerta.aba)" class="group -mx-2.5 flex items-start gap-3 rounded-[10px] px-2.5 py-[11px] hover:bg-fundo-tabela">
                <span class="flex size-7 shrink-0 items-center justify-center rounded-full inset-ring" :class="coresDosAlertas[alerta.tom].icone">
                  <Icone :nome="alerta.icone" :tamanho="15" />
                </span>
                <span class="flex min-w-0 flex-col gap-0.5 pt-[3px]">
                  <span class="text-[14.5px] leading-snug text-suave">
                    <span class="font-semibold text-tinta group-hover:text-primaria group-hover:underline">{{ alerta.item }}</span>
                    ·
                    <span class="font-medium" :class="coresDosAlertas[alerta.tom].acao">{{ alerta.acao }}</span>
                  </span>
                  <span class="text-[13px] leading-snug wrap-anywhere text-suave">{{ alerta.detalhe }}</span>
                </span>
              </RouterLink>
            </li>
          </ul>
        </template>
      </BlocoInicio>
    </div>
  </div>
</template>
