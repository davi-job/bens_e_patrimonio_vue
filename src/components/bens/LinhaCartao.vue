<script setup>
defineProps({
  rotulo: String,
})
</script>

<template>
  <div class="flex min-h-[34px] items-baseline gap-2 py-[7px]">
    <dt class="flex flex-1 items-baseline gap-2">
      <span class="sobretitulo shrink-0 text-[10.5px]">{{ rotulo }}</span>
      <span class="min-w-3 flex-1 border-b border-dotted border-borda-campo opacity-70"></span>
    </dt>
    <dd class="text-right">
      <slot></slot>
    </dd>
  </div>
</template>
