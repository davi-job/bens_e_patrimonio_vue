<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { loja, sair, calcularAlertas } from '../loja.js'
import Icone from './Icone.vue'
import logo from '../assets/logo-pi.svg'

defineProps({
  aberto: Boolean,
})

const emit = defineEmits(['fechar'])

const route = useRoute()
const router = useRouter()

const totalDeAlertas = computed(() => calcularAlertas().total)

const grupos = [
  {
    titulo: '',
    itens: [{ chave: 'inicio', rotulo: 'Início', icone: 'inicio', link: '/inicio' }],
  },
  {
    titulo: 'Patrimônio',
    itens: [
      { chave: 'bens', rotulo: 'Bens', icone: 'bens', link: '/bens' },
      { chave: 'entrada-bem', rotulo: 'Entrada de bem', icone: 'adicionar', link: '/bens/nova' },
    ],
  },
  {
    titulo: 'Almoxarifado',
    itens: [
      { chave: 'estoque', rotulo: 'Estoque', icone: 'estoque', link: '/estoque' },
      { chave: 'alertas', rotulo: 'Alertas', icone: 'alerta', link: '/estoque/alertas' },
      { chave: 'entrada-material', rotulo: 'Entrada de material', icone: 'entrada', link: '/estoque/entrada' },
    ],
  },
]

function sairDoSistema() {
  sair()
  router.push('/login')
}
</script>

<template>
  <div v-if="aberto" class="fixed inset-0 z-40 bg-tinta/40 lg:hidden" @click="emit('fechar')"></div>

  <aside
    :class="aberto ? 'translate-x-0 shadow-flutuante' : '-translate-x-full'"
    class="fixed inset-y-0 left-0 z-50 flex w-64 flex-col overflow-y-auto bg-papel px-3 py-5 transition-transform duration-200 lg:sticky lg:top-3 lg:z-auto lg:h-[calc(100vh-1.5rem)] lg:w-60 lg:translate-x-0 lg:py-2 lg:shadow-none"
  >
    <div class="mb-6 flex items-center justify-between px-2">
      <RouterLink to="/inicio">
        <img :src="logo" alt="Nexum · Gestão de Bens e Patrimônio" class="h-[52px] w-auto" />
      </RouterLink>
      <button class="rounded-lg p-2 text-medio hover:bg-papel-escuro lg:hidden" aria-label="Fechar menu" @click="emit('fechar')">
        <Icone nome="fechar" />
      </button>
    </div>

    <nav class="flex-1">
      <div v-for="grupo in grupos" :key="grupo.titulo" class="mb-4">
        <p v-if="grupo.titulo" class="sobretitulo mb-1.5 px-3">{{ grupo.titulo }}</p>
        <ul>
          <li v-for="item in grupo.itens" :key="item.chave">
            <RouterLink
              :to="item.link"
              :class="route.meta.menu === item.chave ? 'bg-white font-semibold text-tinta shadow-cartao' : 'text-medio hover:bg-papel-escuro/60 hover:text-tinta'"
              class="flex items-center gap-3 rounded-xl px-3 py-2.5 lg:py-2"
            >
              <Icone :nome="item.icone" :tamanho="18" :class="route.meta.menu === item.chave ? 'text-primaria' : 'text-icone'" />
              <span class="flex-1">{{ item.rotulo }}</span>
              <span
                v-if="item.chave === 'alertas' && totalDeAlertas > 0"
                class="rounded-full bg-atencao-etiqueta px-2 py-0.5 font-mono text-[11px] font-semibold text-atencao-texto"
              >
                {{ totalDeAlertas }}
              </span>
            </RouterLink>
          </li>
        </ul>
      </div>
    </nav>

    <div class="mt-4 border-t border-papel-escuro px-2 pt-4 lg:hidden">
      <p class="font-semibold">{{ loja.usuario.nome }}</p>
      <p class="mb-3 text-sm text-suave">{{ loja.usuario.perfil }}</p>
      <button class="botao botao-secundario w-full" @click="sairDoSistema">
        <Icone nome="sair" :tamanho="18" />
        Sair
      </button>
    </div>
  </aside>
</template>
