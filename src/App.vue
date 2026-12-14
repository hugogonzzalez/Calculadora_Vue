<script setup>
import BotonCalc from './components/BotonCalc.vue'

// Un botón de cada tipo para comprobar los estilos
const PRUEBA = [
  { etiqueta: '7', tipo: 'numero' },
  { etiqueta: '+', tipo: 'operador' },
  { etiqueta: 'sin', tipo: 'funcion' },
  { etiqueta: '=', tipo: 'igual' },
  { etiqueta: 'C', tipo: 'borrar' },
  { etiqueta: 'M+', tipo: 'memoria' },
]

function mostrar(etiqueta) {
  console.log('Pulsado:', etiqueta)
}

// Paso 2: para poder probar el analizador desde la consola del navegador
import { evaluar } from './lib/parser.js'
window.evaluar = evaluar
console.log('evaluar("2+3*4") =', evaluar('2+3*4'))
console.log('evaluar("-2^2") =', evaluar('-2^2'))
try {
  evaluar('1/0')
} catch (e) {
  console.log('evaluar("1/0") lanza:', e.message)
}
</script>

<template>
  <div class="min-h-screen bg-fondo bg-[radial-gradient(circle_at_top,#2a0a3a_0%,#07070d_60%)] px-3 py-6 text-slate-200 sm:px-6">
    <header class="mb-6 text-center">
      <h1 class="text-3xl font-black uppercase tracking-[0.2em] text-neon-pink drop-shadow-[0_0_14px_#ff2bd6] sm:text-4xl">
        Calculadora <span class="text-neon-cyan drop-shadow-[0_0_14px_#00f0ff]">Neón</span>
      </h1>
    </header>
    <main class="mx-auto grid max-w-md grid-cols-3 gap-3">
      <BotonCalc
        v-for="b in PRUEBA"
        :key="b.etiqueta"
        :etiqueta="b.etiqueta"
        :tipo="b.tipo"
        @pulsar="mostrar(b.etiqueta)"
      />
      <BotonCalc etiqueta="9" tipo="numero" desactivado @pulsar="mostrar('9')" />
    </main>
  </div>
</template>
