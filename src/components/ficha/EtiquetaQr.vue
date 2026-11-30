<script setup>
import { ref, watch } from 'vue'
import QRCode from 'qrcode'
import { organizacao } from '../../dados.js'
import Icone from '../Icone.vue'

const props = defineProps({
  numero: String,
  descricao: String,
  baixado: Boolean,
})

const imagem = ref('')

async function gerarQr() {
  const endereco = location.href.split('#')[0] + '#/bens/' + props.numero
  imagem.value = await QRCode.toDataURL(endereco, { margin: 0, width: 240 })
}

gerarQr()

watch(() => props.numero, gerarQr)
</script>

<template>
  <div class="flex flex-col gap-3.5">
    <div class="flex justify-center rounded-[14px] border border-borda-leve bg-fundo p-[18px]">
      <div class="@container flex aspect-[63.5/38.1] w-full max-w-80 items-center gap-4 overflow-hidden rounded-[10px] border border-borda bg-white px-5 shadow-elevada">
        <img v-if="imagem" :src="imagem" :alt="'QR code da ficha do bem ' + numero" class="w-[38%] shrink-0" />
        <div class="flex min-w-0 flex-col gap-[1.8cqw]">
          <span class="line-clamp-3 text-[4.3cqw] leading-[1.2] font-semibold text-medio uppercase">{{ organizacao }}</span>
          <span class="font-mono text-[6.9cqw] leading-[1.2] font-semibold tracking-[-0.02em] whitespace-nowrap">{{ numero }}</span>
          <span class="line-clamp-2 text-[5.2cqw] leading-[1.25]">{{ descricao }}</span>
        </div>
      </div>
    </div>

    <p class="text-[13px] leading-[1.45] text-suave">Aponte a câmera do celular para o QR e a ficha abre na hora.</p>

    <a v-if="!baixado" :href="imagem" :download="numero + '.png'" class="botao botao-secundario w-full">
      <Icone nome="etiqueta" :tamanho="18" />
      Baixar etiqueta
    </a>
  </div>
</template>
