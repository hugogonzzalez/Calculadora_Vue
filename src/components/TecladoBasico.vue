<script setup>
// 20 botones generados con v-for. Emite «tecla» con el valor pulsado.
import BotonCalc from './BotonCalc.vue'

const emit = defineEmits(['tecla'])

// etiqueta: lo que se ve · valor: lo que se guarda en la expresión
const TECLAS = [
  { etiqueta: 'C', valor: 'borrar', tipo: 'borrar' },
  { etiqueta: '⌫', valor: 'retroceso', tipo: 'borrar' },
  { etiqueta: '%', valor: '%', tipo: 'operador' },
  { etiqueta: '÷', valor: '/', tipo: 'operador' },
  { etiqueta: '7', valor: '7', tipo: 'numero' },
  { etiqueta: '8', valor: '8', tipo: 'numero' },
  { etiqueta: '9', valor: '9', tipo: 'numero' },
  { etiqueta: '×', valor: '*', tipo: 'operador' },
  { etiqueta: '4', valor: '4', tipo: 'numero' },
  { etiqueta: '5', valor: '5', tipo: 'numero' },
  { etiqueta: '6', valor: '6', tipo: 'numero' },
  { etiqueta: '−', valor: '-', tipo: 'operador' },
  { etiqueta: '1', valor: '1', tipo: 'numero' },
  { etiqueta: '2', valor: '2', tipo: 'numero' },
  { etiqueta: '3', valor: '3', tipo: 'numero' },
  { etiqueta: '+', valor: '+', tipo: 'operador' },
  { etiqueta: '±', valor: 'signo', tipo: 'funcion' },
  { etiqueta: '0', valor: '0', tipo: 'numero' },
  { etiqueta: '.', valor: '.', tipo: 'numero' },
  { etiqueta: '=', valor: 'igual', tipo: 'igual' },
]
</script>

<template>
  <div class="grid content-start grid-cols-4 gap-2 sm:gap-3">
    <BotonCalc
      v-for="t in TECLAS"
      :key="t.etiqueta"
      :etiqueta="t.etiqueta"
      :tipo="t.tipo"
      @pulsar="emit('tecla', t.valor)"
    />
  </div>
</template>
