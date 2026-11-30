<script setup>
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { loja } from './loja.js'
import MenuLateral from './components/MenuLateral.vue'
import BarraTopo from './components/BarraTopo.vue'

const route = useRoute()
const menuAberto = ref(false)

watch(
  () => route.fullPath,
  () => {
    menuAberto.value = false
  },
)
</script>

<template>
  <RouterView v-if="route.meta.publica" />

  <div v-else-if="loja.usuario" class="min-h-screen lg:flex lg:gap-1 lg:p-3 lg:pl-0">
    <MenuLateral :aberto="menuAberto" @fechar="menuAberto = false" />

    <div class="min-h-screen min-w-0 flex-1 bg-white lg:min-h-[calc(100vh-1.5rem)] lg:rounded-[18px] lg:shadow-folha">
      <BarraTopo @abrir-menu="menuAberto = true" />
      <main class="mx-auto max-w-[1360px] px-4 pt-6 pb-16 sm:px-6 lg:px-8 lg:pt-10 xl:px-11">
        <RouterView />
      </main>
    </div>
  </div>
</template>
