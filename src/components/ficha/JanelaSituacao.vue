<script setup>
import { ref, computed, onMounted } from 'vue'
import { alterarSituacao } from '../../loja.js'
import { situacoes } from '../../dados.js'
import EtiquetaSituacao from '../EtiquetaSituacao.vue'
import Icone from '../Icone.vue'

const props = defineProps({
  bem: Object,
})

const emit = defineEmits(['fechar', 'salvo'])

const novaSituacao = ref('')
const motivo = ref('')
const campoSituacao = ref(null)

const opcoes = computed(() => {
  return Object.keys(situacoes).filter((chave) => chave !== props.bem.situacao && chave !== 'baixado')
})

onMounted(() => {
  campoSituacao.value.focus()
})

function salvar() {
  alterarSituacao(props.bem, novaSituacao.value, motivo.value.trim())
  emit('salvo', novaSituacao.value)
}
</script>

<template>
  <div class="fixed inset-0 z-50 flex items-end justify-center bg-tinta/45 p-3 sm:items-center sm:p-6" @click.self="emit('fechar')">
    <form
      class="max-h-full w-full max-w-[480px] overflow-y-auto rounded-[18px] bg-white shadow-flutuante"
      role="dialog"
      aria-modal="true"
      aria-labelledby="janela-situacao-titulo"
      @submit.prevent="salvar"
      @keydown.esc="emit('fechar')"
    >
      <div class="flex items-start justify-between gap-4 px-5 pt-5 sm:px-6 sm:pt-6">
        <div>
          <p class="sobretitulo">{{ bem.numero }}</p>
          <h2 id="janela-situacao-titulo" class="mt-2 font-serif text-[30px] leading-none tracking-[-0.015em]">Alterar situação</h2>
        </div>
        <button type="button" class="-mt-1 -mr-2 rounded-lg p-2 text-medio hover:bg-fundo" aria-label="Fechar" @click="emit('fechar')">
          <Icone nome="fechar" />
        </button>
      </div>

      <div class="flex flex-col gap-5 px-5 pt-4 pb-6 sm:px-6">
        <p class="flex flex-wrap items-center gap-2 text-sm text-suave">
          Hoje o bem está
          <EtiquetaSituacao :situacao="bem.situacao" />
        </p>

        <div>
          <label for="nova-situacao" class="rotulo">Nova situação</label>
          <div class="relative">
            <select id="nova-situacao" ref="campoSituacao" v-model="novaSituacao" class="campo cursor-pointer appearance-none truncate pr-10" required>
              <option value="" disabled>Selecione a situação</option>
              <option v-for="chave in opcoes" :key="chave" :value="chave">{{ situacoes[chave] }}</option>
            </select>
            <Icone nome="abrir" :tamanho="18" class="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-suave" />
          </div>
        </div>

        <div>
          <label for="motivo-situacao" class="rotulo">
            Motivo
            <span class="font-normal text-suave">(opcional)</span>
          </label>
          <textarea id="motivo-situacao" v-model="motivo" rows="3" class="campo h-auto resize-y py-2.5"></textarea>
          <p class="mt-1.5 text-[13px] text-suave">Vai para o histórico do bem, junto com a mudança.</p>
        </div>
      </div>

      <div class="grid grid-cols-2 gap-2 border-t border-borda bg-fundo-tabela px-5 py-4 sm:flex sm:justify-end sm:px-6">
        <button type="button" class="botao botao-secundario" @click="emit('fechar')">Cancelar</button>
        <button type="submit" class="botao botao-primario">Salvar situação</button>
      </div>
    </form>
  </div>
</template>
