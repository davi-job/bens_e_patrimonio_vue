<script setup>
defineProps({
  rotulo: String,
})
</script>

<template>
  <div class="flex items-baseline gap-2 py-[7px]">
    <dt class="sobretitulo flex flex-1 items-baseline gap-2">
      {{ rotulo }}
      <span class="h-px min-w-3 flex-1 border-b border-dotted border-borda-campo"></span>
    </dt>
    <dd class="text-right">
      <slot></slot>
    </dd>
  </div>
</template>
