<script setup>
defineProps({
  numero: String,
  grande: Boolean,
})
</script>

<template>
  <span
    class="inline-flex items-center rounded-md border border-borda-campo bg-white font-mono tracking-tight text-tinta"
    :class="grande ? 'gap-2 px-2.5 py-1 text-sm sm:text-[15px]' : 'gap-1.5 px-1.5 py-px text-[11px] font-semibold'"
  >
    <span class="rounded-full border border-borda-campo" :class="grande ? 'size-2' : 'size-1.5'"></span>
    {{ numero }}
  </span>
</template>
