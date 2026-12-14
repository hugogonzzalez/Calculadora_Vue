<script setup>
// Teclas extra del modo científico. Casi todas solo insertan texto:
// el trabajo de verdad lo hace el analizador (lib/parser.js).
import BotonCalc from './BotonCalc.vue'

defineProps({
  angulo: { type: String, default: 'DEG' },
})

const emit = defineEmits(['tecla'])

const GRUPOS = [
  {
    nombre: 'Trigonometría',
    teclas: [
      { etiqueta: 'sin', valor: 'sin(' },
      { etiqueta: 'cos', valor: 'cos(' },
      { etiqueta: 'tan', valor: 'tan(' },
      { etiqueta: 'sin⁻¹', valor: 'asin(' },
      { etiqueta: 'cos⁻¹', valor: 'acos(' },
      { etiqueta: 'tan⁻¹', valor: 'atan(' },
      { etiqueta: 'sinh', valor: 'sinh(' },
      { etiqueta: 'cosh', valor: 'cosh(' },
      { etiqueta: 'tanh', valor: 'tanh(' },
    ],
  },
  {
    nombre: 'Potencias y raíces',
    teclas: [
      { etiqueta: 'x²', valor: '^2', tipo: 'operador' },
      { etiqueta: 'x³', valor: '^3', tipo: 'operador' },
      { etiqueta: 'xʸ', valor: '^', tipo: 'operador' },
      { etiqueta: '√x', valor: 'sqrt(' },
      { etiqueta: '∛x', valor: 'cbrt(' },
      { etiqueta: 'ⁿ√x', valor: 'nroot(' },
      { etiqueta: '1/x', valor: '^(-1)', tipo: 'operador' },
      { etiqueta: '10ˣ', valor: '10^(' },
      { etiqueta: 'eˣ', valor: 'e^(' },
    ],
  },
  {
    nombre: 'Logaritmos',
    teclas: [
      { etiqueta: 'log', valor: 'log(' },
      { etiqueta: 'ln', valor: 'ln(' },
      { etiqueta: 'log₂', valor: 'log2(' },
      { etiqueta: 'logb', valor: 'logb(' },
    ],
  },
  {
    nombre: 'Otras',
    teclas: [
      { etiqueta: 'π', valor: 'π', tipo: 'numero' },
      { etiqueta: 'e', valor: 'e', tipo: 'numero' },
      { etiqueta: 'n!', valor: '!', tipo: 'operador' },
      { etiqueta: '|x|', valor: 'abs(' },
      { etiqueta: 'mod', valor: 'mod', tipo: 'operador' },
      { etiqueta: 'EXP', valor: 'E', tipo: 'operador' },
      { etiqueta: 'Ans', valor: 'Ans', tipo: 'numero' },
      { etiqueta: '⌊x⌋', valor: 'floor(' },
      { etiqueta: '⌈x⌉', valor: 'ceil(' },
      { etiqueta: 'redondeo', valor: 'round(' },
      { etiqueta: 'aleatorio', valor: 'rand', tipo: 'numero' },
    ],
  },
  {
    nombre: 'Combinatoria',
    teclas: [
      { etiqueta: 'nCr', valor: 'nCr(' },
      { etiqueta: 'nPr', valor: 'nPr(' },
      { etiqueta: 'MCD', valor: 'mcd(' },
      { etiqueta: 'mcm', valor: 'mcm(' },
      { etiqueta: '(', valor: '(', tipo: 'operador' },
      { etiqueta: ')', valor: ')', tipo: 'operador' },
      { etiqueta: ',', valor: ',', tipo: 'operador' },
    ],
  },
]
</script>

<template>
  <div class="space-y-3">
    <div class="flex items-center justify-between">
      <span class="text-xs uppercase tracking-widest text-slate-400">Ángulos</span>
      <BotonCalc
        :etiqueta="angulo === 'DEG' ? 'DEG → RAD' : 'RAD → DEG'"
        tipo="funcion"
        class="px-4 text-sm"
        @pulsar="emit('tecla', 'angulo')"
      />
    </div>
    <section v-for="grupo in GRUPOS" :key="grupo.nombre">
      <h3 class="mb-1 text-xs uppercase tracking-widest text-slate-400">{{ grupo.nombre }}</h3>
      <div class="grid grid-cols-4 gap-2">
        <BotonCalc
          v-for="t in grupo.teclas"
          :key="t.etiqueta"
          :etiqueta="t.etiqueta"
          :tipo="t.tipo ?? 'funcion'"
          :class="t.etiqueta.length > 5 ? 'text-xs' : 'text-sm'"
          @pulsar="emit('tecla', t.valor)"
        />
      </div>
    </section>
  </div>
</template>
