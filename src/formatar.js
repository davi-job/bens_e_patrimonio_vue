import { medidas } from './dados.js'

export function dinheiro(valor) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

export function dinheiroCurto(valor) {
  if (valor < 1000) {
    return dinheiro(valor)
  }
  const mil = (valor / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })
  return 'R$ ' + mil + ' mil'
}

export function data(texto) {
  if (!texto) {
    return '—'
  }
  const [ano, mes, dia] = texto.slice(0, 10).split('-')
  return dia + '/' + mes + '/' + ano
}

export function dataHora(texto) {
  return data(texto) + ' ' + texto.slice(11, 16)
}

export function hoje() {
  return new Date().toLocaleDateString('en-CA')
}

export function agora() {
  const momento = new Date()
  return momento.toLocaleDateString('en-CA') + 'T' + momento.toTimeString().slice(0, 5)
}

export function diasAte(texto) {
  const inicioDeHoje = new Date(hoje() + 'T00:00')
  const dia = new Date(texto + 'T00:00')
  return Math.round((dia - inicioDeHoje) / 86400000)
}

export function quantidade(numero, medida) {
  const nomes = medidas[medida]
  const nome = numero === 1 ? nomes[0] : nomes[1]
  return numero.toLocaleString('pt-BR') + ' ' + nome
}
