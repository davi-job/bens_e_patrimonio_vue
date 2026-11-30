<script setup>
import { ref } from 'vue'
import QRCode from 'qrcode'
import { organizacao } from '../../dados.js'

const etiquetas = [
  {
    numero: '2022-000031',
    descricao: 'Mesa de reunião',
    frente: false,
    aparencia: 'translate-x-[22px] rotate-6 bg-fundo-tabela shadow-elevada',
  },
  {
    numero: '2023-000014',
    descricao: 'Projetor multimídia',
    frente: false,
    aparencia: '-translate-x-[12px] translate-y-[60px] -rotate-[4.5deg] bg-fundo-tabela shadow-elevada',
  },
  {
    numero: '2024-000007',
    descricao: 'Teclado musical',
    frente: true,
    aparencia: 'translate-x-[8px] translate-y-[128px] -rotate-1 bg-white shadow-flutuante',
  },
]

const imagemDoQrCode = ref('')

async function gerarQrCode() {
  imagemDoQrCode.value = await QRCode.toDataURL('2024-000007', { margin: 0, width: 126, color: { dark: '#0f1b2a' } })
}

gerarQrCode()
</script>

<template>
  <div class="relative h-[252px]" aria-hidden="true">
    <div
      v-for="etiqueta in etiquetas"
      :key="etiqueta.numero"
      class="absolute top-0 left-0 grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3.5 rounded-xl border border-borda-botao py-4 pr-4 pl-3.5"
      :class="etiqueta.aparencia"
    >
      <span class="size-3.5 rounded-full border-[1.5px] border-borda-campo bg-papel inset-shadow-xs"></span>

      <span class="flex min-w-0 flex-col gap-[3px] border-l border-dashed border-borda-botao pl-3.5">
        <span class="font-mono text-base leading-snug font-semibold tracking-tight whitespace-nowrap tabular-nums">
          {{ etiqueta.numero }}
        </span>
        <span class="truncate text-[12.5px] text-medio">{{ etiqueta.descricao }}</span>
        <span
          class="mt-1 truncate font-mono text-[9px] font-medium tracking-[0.08em] text-rotulo uppercase"
          :class="{ invisible: !etiqueta.frente }"
        >
          {{ organizacao }}
        </span>
      </span>

      <span v-if="etiqueta.frente" class="size-[63px]">
        <img v-if="imagemDoQrCode" :src="imagemDoQrCode" alt="" class="size-[63px]" />
      </span>

      <span v-else class="relative size-[63px]">
        <span class="absolute top-0 left-0 flex size-5 items-center justify-center border-4 border-tinta">
          <span class="size-1 bg-tinta"></span>
        </span>
        <span class="absolute top-0 right-0 flex size-5 items-center justify-center border-4 border-tinta">
          <span class="size-1 bg-tinta"></span>
        </span>
      </span>
    </div>
  </div>
</template>
