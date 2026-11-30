<script setup>
defineProps({
  rotulo: String,
})
</script>

<template>
  <div class="flex min-w-0 flex-col gap-[3px] border-t border-borda-leve pt-[11px] pb-3">
    <dt class="sobretitulo text-[10.5px] tracking-[0.09em]">{{ rotulo }}</dt>
    <dd class="leading-[1.45] wrap-break-word">
      <slot></slot>
    </dd>
  </div>
</template>
