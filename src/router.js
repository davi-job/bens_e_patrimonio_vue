import { createRouter, createWebHashHistory } from 'vue-router'
import { loja } from './loja.js'
import LoginView from './views/LoginView.vue'
import InicioView from './views/InicioView.vue'
import BensView from './views/BensView.vue'
import EntradaBemView from './views/EntradaBemView.vue'
import FichaBemView from './views/FichaBemView.vue'
import EstoqueView from './views/EstoqueView.vue'
import AlertasView from './views/AlertasView.vue'
import EntradaMaterialView from './views/EntradaMaterialView.vue'

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', redirect: '/inicio' },
    { path: '/login', component: LoginView, meta: { titulo: 'Entrar', publica: true } },
    { path: '/inicio', component: InicioView, meta: { titulo: 'Início', menu: 'inicio' } },
    { path: '/bens', component: BensView, meta: { titulo: 'Bens', menu: 'bens' } },
    { path: '/bens/nova', component: EntradaBemView, meta: { titulo: 'Entrada de bem', menu: 'entrada-bem' } },
    { path: '/bens/:numero', component: FichaBemView, meta: { titulo: 'Ficha do bem', menu: 'bens' } },
    { path: '/estoque', component: EstoqueView, meta: { titulo: 'Estoque', menu: 'estoque' } },
    { path: '/estoque/alertas', component: AlertasView, meta: { titulo: 'Alertas de estoque', menu: 'alertas' } },
    { path: '/estoque/entrada', component: EntradaMaterialView, meta: { titulo: 'Entrada de material', menu: 'entrada-material' } },
    { path: '/:caminho(.*)*', redirect: '/inicio' },
  ],
  scrollBehavior(to, from) {
    if (to.path === from.path) {
      return false
    }
    return { top: 0 }
  },
})

router.beforeEach((to) => {
  if (!to.meta.publica && !loja.usuario) {
    return { path: '/login', query: { voltar: to.fullPath } }
  }
  if (to.path === '/login' && loja.usuario) {
    return '/inicio'
  }
})

router.afterEach((to) => {
  document.title = to.meta.titulo + ' · Nexum'
})

export default router
