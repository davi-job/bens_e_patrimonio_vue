<script setup>
defineProps({
  login: String,
  senha: String,
})

const emit = defineEmits(['preencher'])
</script>

<template>
  <div class="rounded-xl border border-dashed border-borda-botao bg-fundo-tabela p-4">
    <div class="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
      <p class="sobretitulo">Acesso de demonstração</p>
      <button type="button" class="botao botao-secundario h-8 rounded-lg px-3 text-[13px]" @click="emit('preencher')">
        Preencher
      </button>
    </div>

    <dl class="mt-3 grid grid-cols-[auto_1fr] items-baseline gap-x-4 gap-y-1 text-sm">
      <dt class="text-suave">Usuário</dt>
      <dd class="font-mono text-[13px] font-medium text-tinta">{{ login }}</dd>
      <dt class="text-suave">Senha</dt>
      <dd class="font-mono text-[13px] font-medium text-tinta">{{ senha }}</dd>
    </dl>
  </div>
</template>
