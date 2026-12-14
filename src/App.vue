<script setup>
// App.vue: conecta los componentes (que emiten eventos) con el composable (que decide)
import PantallaCalc from './components/PantallaCalc.vue'
import TecladoBasico from './components/TecladoBasico.vue'
import { useCalculadora } from './composables/useCalculadora.js'

const calc = useCalculadora()
</script>

<template>
  <div class="min-h-screen bg-fondo bg-[radial-gradient(circle_at_top,#2a0a3a_0%,#07070d_60%)] px-3 py-6 text-slate-200 sm:px-6">
    <header class="mb-6 text-center">
      <h1 class="text-3xl font-black uppercase tracking-[0.2em] text-neon-pink drop-shadow-[0_0_14px_#ff2bd6] sm:text-4xl">
        Calculadora <span class="text-neon-cyan drop-shadow-[0_0_14px_#00f0ff]">Neón</span>
      </h1>
    </header>
    <main class="mx-auto max-w-md space-y-4 rounded-[2rem] border-2 border-neon-pink/40 bg-panel/70 p-4 shadow-[0_0_30px_#ff2bd633] sm:p-6">
      <PantallaCalc
        :expresion="calc.expresionPantalla.value"
        :resultado="calc.resultadoPantalla.value"
        :error="calc.error.value"
      />
      <TecladoBasico @tecla="calc.teclear" />
    </main>
  </div>
</template>
