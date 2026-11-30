<script setup>
import { data, quantidade } from '../../formatar.js'
import PrazoDoLote from './PrazoDoLote.vue'

defineProps({
  lotes: Array,
  medida: String,
})
</script>

<template>
  <table class="w-full text-[13.5px]">
    <thead>
      <tr>
        <th scope="col" class="sobretitulo pb-2 text-left text-[10px]">Lote</th>
        <th scope="col" colspan="2" class="sobretitulo pb-2 text-left text-[10px]">Validade</th>
        <th scope="col" class="sobretitulo pb-2 text-right text-[10px]">Quantidade</th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="(lote, indice) in lotes" :key="indice" class="border-t border-dashed border-borda">
        <td class="py-2 pr-6 font-mono text-[13px] font-medium text-tinta">{{ lote.codigo }}</td>
        <td class="py-2 pr-3 whitespace-nowrap text-medio">{{ data(lote.validade) }}</td>
        <td class="w-full py-2 pr-5">
          <PrazoDoLote :validade="lote.validade" />
        </td>
        <td class="py-2 text-right font-medium whitespace-nowrap text-tinta">{{ quantidade(lote.quantidade, medida) }}</td>
      </tr>
    </tbody>
  </table>
</template>
