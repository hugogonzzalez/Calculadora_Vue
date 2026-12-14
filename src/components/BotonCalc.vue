<script setup>
// Botón reutilizable. Solo PINTA y AVISA: no sabe nada de la expresión.
import { computed } from 'vue'

const props = defineProps({
  etiqueta: { type: String, required: true },
  tipo: {
    type: String,
    default: 'numero',
    validator: (v) => ['numero', 'operador', 'funcion', 'igual', 'borrar', 'memoria'].includes(v),
  },
  desactivado: { type: Boolean, default: false },
})

const emit = defineEmits(['pulsar'])

// Clases de cada tipo. Escritas completas para que Tailwind las encuentre.
const ESTILOS = {
  numero:
    'text-neon-cyan border-neon-cyan shadow-[0_0_12px_#00f0ff55] hover:bg-neon-cyan/15 focus-visible:ring-neon-cyan',
  operador:
    'text-neon-pink border-neon-pink shadow-[0_0_12px_#ff2bd655] hover:bg-neon-pink/15 focus-visible:ring-neon-pink',
  funcion:
    'text-neon-green border-neon-green shadow-[0_0_12px_#39ff1455] hover:bg-neon-green/15 focus-visible:ring-neon-green',
  igual:
    'bg-neon-yellow text-fondo border-neon-yellow font-bold shadow-[0_0_24px_#f5ff00cc] hover:bg-white focus-visible:ring-white',
  borrar:
    'text-neon-orange border-neon-orange shadow-[0_0_12px_#ff8a0055] hover:bg-neon-orange/15 focus-visible:ring-neon-orange',
  memoria:
    'text-neon-violet border-neon-violet shadow-[0_0_12px_#b026ff55] hover:bg-neon-violet/15 focus-visible:ring-neon-violet',
}

const clases = computed(() => ESTILOS[props.tipo])
</script>

<template>
  <button
    type="button"
    class="min-h-12 rounded-full border-2 px-2 py-2 text-base font-semibold transition duration-150 select-none active:scale-95 focus:outline-none focus-visible:ring-4 focus-visible:ring-offset-2 focus-visible:ring-offset-fondo disabled:cursor-not-allowed disabled:opacity-25 disabled:shadow-none disabled:active:scale-100"
    :class="clases"
    :disabled="desactivado"
    @click="emit('pulsar')"
  >
    {{ etiqueta }}
  </button>
</template>
