<script setup>
// Pestañas para elegir el modo. Recibe el modo activo y emite «cambiar».
defineProps({
  modos: { type: Array, required: true }, // [{ id, nombre }]
  activo: { type: String, required: true },
})
const emit = defineEmits(['cambiar'])
</script>

<template>
  <nav class="grid grid-cols-2 gap-2 sm:grid-cols-4" role="tablist" aria-label="Modo de la calculadora">
    <button
      v-for="m in modos"
      :key="m.id"
      type="button"
      role="tab"
      :aria-selected="m.id === activo"
      class="rounded-full border-2 px-3 py-2 text-sm font-bold uppercase tracking-wider transition active:scale-95 focus:outline-none focus-visible:ring-4 focus-visible:ring-neon-pink"
      :class="
        m.id === activo
          ? 'border-neon-pink bg-neon-pink/20 text-neon-pink shadow-[0_0_16px_#ff2bd699]'
          : 'border-slate-700 text-slate-400 hover:border-neon-pink/60 hover:text-neon-pink'
      "
      @click="emit('cambiar', m.id)"
    >
      {{ m.nombre }}
    </button>
  </nav>
</template>
