<script setup>
// Pantalla: recibe todo por props y lo muestra. No calcula nada.
defineProps({
  expresion: { type: String, default: '' },
  resultado: { type: String, default: '' },
  error: { type: String, default: '' },
  memoria: { type: Boolean, default: false },
  angulo: { type: String, default: '' },
})
</script>

<template>
  <div class="rounded-3xl border-2 border-neon-cyan/60 bg-black/60 p-4 shadow-[0_0_20px_#00f0ff44] font-mono">
    <div class="flex h-5 items-center gap-2 text-xs font-bold">
      <span v-if="memoria" class="text-neon-violet drop-shadow-[0_0_6px_#b026ff]" title="Hay un valor en memoria">M</span>
      <span v-if="angulo" class="text-neon-green">{{ angulo }}</span>
    </div>
    <p class="min-h-6 break-all text-right text-sm text-slate-400">{{ expresion || ' ' }}</p>
    <p
      aria-live="polite"
      class="min-h-12 break-all text-right text-4xl font-bold"
      :class="error ? 'text-lg text-neon-orange drop-shadow-[0_0_8px_#ff8a00]' : 'text-neon-cyan drop-shadow-[0_0_10px_#00f0ff]'"
    >
      {{ error || resultado || (expresion ? ' ' : '0') }}
    </p>
  </div>
</template>
