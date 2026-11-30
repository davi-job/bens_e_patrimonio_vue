import { reactive } from 'vue'
import * as dados from './dados.js'
import { agora, diasAte, dinheiro, quantidade } from './formatar.js'

const usuarioSalvo = localStorage.getItem('usuario')

export const loja = reactive({
  usuario: usuarioSalvo ? JSON.parse(usuarioSalvo) : null,
  bens: dados.bens,
  estoque: dados.estoque.map((linha) => ({
    ...linha,
    item: dados.itens.find((item) => item.id === linha.itemId),
  })),
  atividades: dados.atividades,
})

export function entrar(login, senha) {
  const usuario = dados.usuarios.find((u) => u.login === login && u.senha === senha)
  if (!usuario) {
    return false
  }
  loja.usuario = { nome: usuario.nome, perfil: usuario.perfil }
  localStorage.setItem('usuario', JSON.stringify(loja.usuario))
  return true
}

export function sair() {
  loja.usuario = null
  localStorage.removeItem('usuario')
}

function registrarAtividade(icone, titulo, detalhe) {
  loja.atividades.unshift({
    icone,
    titulo,
    detalhe,
    quando: 'agora',
    pessoa: loja.usuario.nome,
  })
}

export function buscarBem(numero) {
  return loja.bens.find((bem) => bem.numero === numero)
}

export function registrarBem(novoBem) {
  const ano = new Date().getFullYear()
  const numerosDoAno = loja.bens
    .filter((bem) => bem.numero.startsWith(ano + '-'))
    .map((bem) => Number(bem.numero.slice(5)))
  const proximo = Math.max(0, ...numerosDoAno) + 1
  const numero = ano + '-' + String(proximo).padStart(6, '0')

  let origem = dados.formas[novoBem.forma]
  if (novoBem.projeto) {
    origem = 'Compra com recurso do projeto ' + novoBem.projeto
  }
  if (novoBem.doador) {
    origem = 'Doação de ' + novoBem.doador
  }

  loja.bens.unshift({
    ...novoBem,
    numero,
    foto: null,
    retornoPrevisto: null,
    emprestadoPara: null,
    historico: [
      {
        tipo: 'entrada',
        descricao: origem + '. Número ' + numero + '.',
        data: agora(),
        usuario: loja.usuario.nome,
      },
    ],
  })

  registrarAtividade('entrada', 'Entrada de bem: ' + novoBem.descricao, numero + ' · ' + dinheiro(novoBem.valor))
  return numero
}

export function alterarSituacao(bem, novaSituacao, motivo) {
  let descricao = 'De ' + dados.situacoes[bem.situacao] + ' para ' + dados.situacoes[novaSituacao] + '.'
  if (motivo) {
    descricao += ' Motivo: ' + motivo
  }
  bem.historico.unshift({
    tipo: 'mudanca_situacao',
    descricao,
    data: agora(),
    usuario: loja.usuario.nome,
  })
  bem.situacao = novaSituacao
  bem.retornoPrevisto = null
  bem.emprestadoPara = null
  registrarAtividade('historico', 'Situação alterada: ' + bem.descricao, descricao)
}

export function registrarEntradaMaterial(entrada) {
  for (const novo of entrada.itens) {
    const item = dados.itens.find((i) => i.id === novo.itemId)
    const lotes = []
    if (novo.lote) {
      lotes.push({ codigo: novo.lote, validade: novo.validade || null, quantidade: novo.quantidade })
    }

    const linha = loja.estoque.find((l) => l.itemId === novo.itemId && l.almoxarifado === entrada.almoxarifado)
    if (linha) {
      const valorAntes = linha.quantidade * linha.custoMedio
      const valorNovo = novo.quantidade * novo.valorUnitario
      linha.quantidade += novo.quantidade
      linha.custoMedio = Math.round(((valorAntes + valorNovo) / linha.quantidade) * 100) / 100
      linha.lotes.push(...lotes)
    } else {
      loja.estoque.push({
        id: loja.estoque.length + 1,
        itemId: novo.itemId,
        almoxarifado: entrada.almoxarifado,
        quantidade: novo.quantidade,
        custoMedio: novo.valorUnitario,
        lotes,
        item,
      })
    }
  }

  const total = entrada.itens.reduce((soma, novo) => soma + novo.quantidade * novo.valorUnitario, 0)
  const nomes = entrada.itens.map((novo) => dados.itens.find((i) => i.id === novo.itemId).nome)
  let textoDosItens = entrada.itens.length + ' itens'
  if (entrada.itens.length === 1) {
    textoDosItens = '1 item'
  }
  registrarAtividade('entrada', 'Entrada de ' + textoDosItens + ' no estoque', nomes.join(', ') + ' · ' + entrada.almoxarifado + ' · ' + dinheiro(total))
}

export function darBaixaNoLote(linha, lote) {
  linha.quantidade -= lote.quantidade
  linha.lotes = linha.lotes.filter((l) => l !== lote)
  registrarAtividade('remover', 'Baixa por vencimento: ' + linha.item.nome, 'Lote ' + lote.codigo + ' · ' + quantidade(lote.quantidade, linha.item.medida) + ' · ' + linha.almoxarifado)
}

export function calcularAlertas() {
  const abaixoDoMinimo = loja.estoque.filter((linha) => linha.quantidade <= linha.item.minimo)
  const vencendo = []
  const vencidos = []

  for (const linha of loja.estoque) {
    for (const lote of linha.lotes) {
      if (!lote.validade) {
        continue
      }
      const dias = diasAte(lote.validade)
      if (dias < 0) {
        vencidos.push({ linha, lote, dias })
      } else if (dias <= 30) {
        vencendo.push({ linha, lote, dias })
      }
    }
  }

  vencendo.sort((a, b) => a.dias - b.dias)

  return {
    abaixoDoMinimo,
    vencendo,
    vencidos,
    total: abaixoDoMinimo.length + vencendo.length + vencidos.length,
  }
}
