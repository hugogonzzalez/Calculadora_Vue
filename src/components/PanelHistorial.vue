<script setup>
// Lista de operaciones. Al pulsar una, emite «elegir» con la entrada.
defineProps({
  entradas: { type: Array, required: true },
})
const emit = defineEmits(['elegir', 'borrar'])
</script>

<template>
  <section class="rounded-3xl border-2 border-neon-pink/40 bg-panel/80 p-4 shadow-[0_0_16px_#ff2bd633]">
    <div class="mb-2 flex items-center justify-between">
      <h2 class="text-sm font-bold uppercase tracking-wider text-neon-pink">Historial</h2>
      <button
        v-if="entradas.length"
        type="button"
        class="rounded-full border border-neon-orange px-3 py-1 text-xs text-neon-orange transition hover:bg-neon-orange/15 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-orange"
        @click="emit('borrar')"
      >
        Borrar historial
      </button>
    </div>

    <p v-if="!entradas.length" class="py-6 text-center text-sm text-slate-500">
      Todavía no hay operaciones.
    </p>

    <ol v-else class="max-h-96 space-y-1 overflow-y-auto pr-1">
      <li v-for="e in entradas" :key="e.id">
        <button
          type="button"
          class="w-full rounded-xl px-3 py-2 text-right font-mono transition hover:bg-white/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-pink"
          :title="Number.isFinite(e.valor) ? 'Añadir el resultado a la expresión' : ''"
          @click="emit('elegir', e)"
        >
          <span class="block text-[10px] uppercase tracking-widest text-slate-500">{{ e.modo }}</span>
          <span class="block break-all text-xs text-slate-400">{{ e.expresion }}</span>
          <span class="block break-all text-lg text-neon-cyan">= {{ e.resultado }}</span>
        </button>
      </li>
    </ol>
  </section>
</template>
