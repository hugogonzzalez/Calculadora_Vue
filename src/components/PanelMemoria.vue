<script setup>
// Botones de memoria. Solo avisan: App.vue decide qué hacer en cada modo.
import BotonCalc from './BotonCalc.vue'
import { formatear } from '../lib/parser.js'

defineProps({
  valor: { type: Number, default: 0 },
})

const emit = defineEmits(['accion'])

const BOTONES = [
  { etiqueta: 'MC', accion: 'mc' },
  { etiqueta: 'MR', accion: 'mr' },
  { etiqueta: 'M+', accion: 'mmas' },
  { etiqueta: 'M−', accion: 'mmenos' },
  { etiqueta: 'MS', accion: 'ms' },
]
</script>

<template>
  <section class="rounded-3xl border-2 border-neon-violet/50 bg-panel/80 p-4 shadow-[0_0_16px_#b026ff33]">
    <h2 class="mb-2 flex justify-between text-sm font-bold uppercase tracking-wider text-neon-violet">
      Memoria
      <span class="font-mono normal-case">{{ formatear(valor) }}</span>
    </h2>
    <div class="grid grid-cols-5 gap-2">
      <BotonCalc
        v-for="b in BOTONES"
        :key="b.accion"
        :etiqueta="b.etiqueta"
        tipo="memoria"
        class="px-1 text-sm"
        @pulsar="emit('accion', b.accion)"
      />
    </div>
  </section>
</template>
