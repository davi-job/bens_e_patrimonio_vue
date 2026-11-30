<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { entrar } from '../loja.js'
import { organizacao, usuarios } from '../dados.js'
import Icone from '../components/Icone.vue'
import Aviso from '../components/Aviso.vue'
import EtiquetasIlustracao from '../components/login/EtiquetasIlustracao.vue'
import AcessoDemonstracao from '../components/login/AcessoDemonstracao.vue'
import logo from '../assets/logo-pi.svg'

const route = useRoute()
const router = useRouter()

const usuario = ref('')
const senha = ref('')
const mostrarSenha = ref(false)
const erro = ref(false)

const demonstracao = usuarios[0]

const beneficios = [
  { numero: '01', texto: 'Etiqueta com QR code e ficha de cada bem', modulo: 'Patrimônio' },
  { numero: '02', texto: 'Requisições e saídas com histórico completo', modulo: 'Almoxarifado' },
  { numero: '03', texto: 'Inventário pelo celular, em qualquer unidade', modulo: 'Inventário' },
  { numero: '04', texto: 'Prestação de contas por projeto em um clique', modulo: 'Relatórios' },
]

function preencherDemonstracao() {
  usuario.value = demonstracao.login
  senha.value = demonstracao.senha
  erro.value = false
}

function enviar() {
  const deuCerto = entrar(usuario.value.trim(), senha.value)
  if (!deuCerto) {
    erro.value = true
    senha.value = ''
    return
  }
  if (route.query.voltar) {
    router.push(route.query.voltar)
  } else {
    router.push('/inicio')
  }
}
</script>

<template>
  <div class="min-h-screen bg-papel pb-8 lg:pb-0">
    <div class="mx-auto max-w-[480px] lg:flex lg:min-h-screen lg:max-w-none">
      <div class="px-5 pt-5 sm:px-0 sm:pt-10 lg:flex lg:flex-1 lg:flex-col lg:pt-9 lg:pr-12 lg:pb-8 lg:pl-16">
        <img :src="logo" alt="Nexum · Gestão de Bens e Patrimônio" class="w-32 sm:w-36 lg:w-[150px]" />

        <div class="lg:flex lg:flex-1 lg:flex-col lg:justify-center lg:py-8">
          <div class="flex items-center gap-12">
            <div class="flex flex-1 flex-col gap-2.5 pt-7 pb-6 sm:gap-3.5 sm:pt-9 sm:pb-7 lg:gap-4 lg:p-0">
              <p class="sobretitulo">Patrimônio e almoxarifado</p>
              <p
                class="max-w-[14ch] font-serif text-4xl leading-none tracking-tight text-balance sm:text-5xl lg:max-w-none lg:text-[56px] lg:leading-[0.98] xl:text-[66px] 2xl:text-[80px]"
              >
                Gestão <em class="text-primaria">rastreável</em> de bens e estoque
              </p>
              <p class="max-w-[46ch] leading-relaxed text-suave sm:text-[15.5px]">
                Cada bem com número de patrimônio, ficha e histórico. Cada item do estoque com lote, validade e saldo
                por almoxarifado.
              </p>
            </div>

            <EtiquetasIlustracao class="hidden w-[268px] shrink-0 xl:block" />
          </div>

          <ol class="mt-9 hidden border-t-[1.5px] border-tinta lg:block" aria-label="O que o sistema faz">
            <li
              v-for="beneficio in beneficios"
              :key="beneficio.numero"
              class="flex min-h-[46px] items-center gap-2.5 border-b border-papel-escuro py-2.5"
            >
              <span class="w-7.5 shrink-0 font-mono text-[11.5px] font-medium tracking-[0.04em] text-rotulo" aria-hidden="true">
                {{ beneficio.numero }}
              </span>
              <span class="min-w-0 flex-1 font-medium">{{ beneficio.texto }}</span>
              <span class="font-mono text-[10.5px] font-medium tracking-[0.1em] text-rotulo uppercase" aria-hidden="true">
                {{ beneficio.modulo }}
              </span>
            </li>
          </ol>
        </div>

        <p class="hidden items-center gap-2.5 font-mono text-[10.5px] font-medium tracking-[0.1em] text-rotulo uppercase lg:flex">
          <span class="size-[7px] shrink-0 rounded-full bg-marca ring-3 ring-marca-clara"></span>
          {{ organizacao }}
        </p>
      </div>

      <div
        class="mx-2.5 rounded-[18px] border border-borda bg-white px-5 pt-7 pb-6.5 shadow-folha sm:mx-0 sm:px-10 sm:pt-9 sm:pb-8 lg:my-2.5 lg:mr-2.5 lg:flex lg:w-[32%] lg:min-w-[380px] lg:shrink-0 lg:items-center lg:justify-center lg:p-8 xl:px-12"
      >
        <div class="mx-auto flex w-full max-w-[380px] flex-col gap-6 lg:gap-7">
          <div class="flex flex-col gap-2">
            <p class="sobretitulo">Acesso ao sistema</p>
            <h1 class="mt-0.5 font-serif text-[40px] leading-none tracking-tight lg:text-[52px]">Entrar</h1>
            <p class="text-suave">Use o usuário e a senha que o administrador criou para você.</p>
          </div>

          <Aviso v-if="erro" tipo="erro">Usuário ou senha incorretos. Confira e tente de novo.</Aviso>

          <form class="flex flex-col gap-4.5" @submit.prevent="enviar">
            <div>
              <label for="usuario" class="rotulo">Usuário</label>
              <input
                id="usuario"
                v-model="usuario"
                type="text"
                class="campo h-12"
                autocomplete="username"
                autocapitalize="none"
                spellcheck="false"
                placeholder="seu.usuario"
                required
              />
            </div>

            <div>
              <label for="senha" class="rotulo">Senha</label>
              <div class="relative">
                <input
                  id="senha"
                  v-model="senha"
                  :type="mostrarSenha ? 'text' : 'password'"
                  class="campo h-12 pr-12"
                  autocomplete="current-password"
                  required
                />
                <button
                  type="button"
                  class="absolute top-1/2 right-1.5 flex size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-icone hover:bg-fundo hover:text-tinta"
                  :aria-label="mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'"
                  :aria-pressed="mostrarSenha"
                  aria-controls="senha"
                  @click="mostrarSenha = !mostrarSenha"
                >
                  <Icone :nome="mostrarSenha ? 'olho-fechado' : 'olho'" :tamanho="18" />
                </button>
              </div>
            </div>

            <button type="submit" class="group botao botao-primario mt-1 h-12 w-full">
              Entrar
              <Icone nome="seta" :tamanho="18" class="transition-transform group-hover:translate-x-[3px]" />
            </button>
          </form>

          <AcessoDemonstracao :login="demonstracao.login" :senha="demonstracao.senha" @preencher="preencherDemonstracao" />

          <p class="flex items-start gap-2 border-t border-borda-leve pt-4.5 text-[13.5px] text-suave">
            <Icone nome="informacao" :tamanho="16" class="mt-0.5 text-icone" />
            <span>Esqueceu a senha? Fale com o administrador do sistema.</span>
          </p>
        </div>
      </div>

      <p class="mt-6 flex items-center gap-2.5 px-5 font-mono text-[10.5px] font-medium tracking-[0.1em] text-rotulo uppercase sm:px-0 lg:hidden">
        <span class="size-[7px] shrink-0 rounded-full bg-marca ring-3 ring-marca-clara"></span>
        {{ organizacao }}
      </p>
    </div>
  </div>
</template>
