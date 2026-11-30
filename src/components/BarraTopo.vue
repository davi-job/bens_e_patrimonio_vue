<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { loja, sair, buscarBem } from '../loja.js'
import { organizacao } from '../dados.js'
import Icone from './Icone.vue'
import simbolo from '../assets/simbolo-pi.svg'

const emit = defineEmits(['abrirMenu'])

const router = useRouter()
const busca = ref('')
const contaAberta = ref(false)

const iniciais = computed(() => {
  const partes = loja.usuario.nome.split(' ')
  return partes[0][0] + partes[1][0]
})

function buscar() {
  const termo = busca.value.trim()
  if (!termo) {
    return
  }
  if (buscarBem(termo)) {
    router.push('/bens/' + termo)
  } else {
    router.push({ path: '/bens', query: { busca: termo } })
  }
  busca.value = ''
}

function sairDoSistema() {
  sair()
  router.push('/login')
}
</script>

<template>
  <header class="flex h-14 items-center gap-3 border-b border-borda px-4 sm:px-6 lg:h-[60px]">
    <button class="-ml-2 rounded-lg p-2 text-medio hover:bg-fundo lg:hidden" aria-label="Abrir menu" @click="emit('abrirMenu')">
      <Icone nome="menu" />
    </button>

    <RouterLink to="/inicio" class="flex items-center gap-2 lg:hidden">
      <img :src="simbolo" alt="" class="h-7 w-auto" />
      <span class="text-lg font-bold tracking-tight text-tinta">NEXUM</span>
    </RouterLink>

    <p class="hidden min-w-0 items-center gap-2.5 text-sm text-medio lg:flex">
      <span class="size-2 shrink-0 rounded-full bg-marca"></span>
      <span class="truncate">{{ organizacao }}</span>
    </p>

    <form class="ml-auto hidden w-full max-w-sm md:block" @submit.prevent="buscar">
      <label for="busca-topo" class="sr-only">Buscar bem</label>
      <div class="relative">
        <Icone nome="buscar" :tamanho="17" class="absolute top-1/2 left-3 -translate-y-1/2 text-icone" />
        <input
          id="busca-topo"
          v-model="busca"
          type="search"
          placeholder="Buscar bem por nº ou descrição"
          class="h-10 w-full rounded-xl border border-borda bg-fundo pr-3 pl-10 text-sm placeholder:text-suave focus:border-primaria focus:bg-white focus:outline-2 focus:outline-primaria/20"
        />
      </div>
    </form>

    <RouterLink to="/bens" class="ml-auto rounded-lg p-2 text-medio hover:bg-fundo md:hidden" aria-label="Buscar bens">
      <Icone nome="buscar" />
    </RouterLink>

    <div class="relative">
      <button class="flex items-center gap-2.5 rounded-xl p-1 hover:bg-fundo xl:pr-2" @click="contaAberta = !contaAberta">
        <span class="flex size-9 items-center justify-center rounded-full bg-primaria text-sm font-semibold text-white">
          {{ iniciais }}
        </span>
        <span class="hidden text-left leading-tight xl:block">
          <span class="block text-sm font-semibold">{{ loja.usuario.nome }}</span>
          <span class="block text-xs text-suave">{{ loja.usuario.perfil }}</span>
        </span>
        <Icone nome="abrir" :tamanho="16" class="hidden text-icone xl:block" />
      </button>

      <div v-if="contaAberta" class="fixed inset-0 z-20" @click="contaAberta = false"></div>
      <div v-if="contaAberta" class="absolute right-0 z-30 mt-2 w-56 rounded-2xl border border-borda bg-white p-2 shadow-flutuante">
        <p class="px-3 pt-2 font-semibold">{{ loja.usuario.nome }}</p>
        <p class="mb-2 border-b border-borda px-3 pb-3 text-sm text-suave">{{ loja.usuario.perfil }}</p>
        <button class="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-medio hover:bg-fundo" @click="sairDoSistema">
          <Icone nome="sair" :tamanho="18" />
          Sair
        </button>
      </div>
    </div>
  </header>
</template>
