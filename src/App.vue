<script setup>
// App.vue: guarda el modo activo y conecta componentes con el composable
import { ref } from 'vue'
import SelectorModo from './components/SelectorModo.vue'
import PantallaCalc from './components/PantallaCalc.vue'
import TecladoBasico from './components/TecladoBasico.vue'
import TecladoCientifico from './components/TecladoCientifico.vue'
import PanelProgramador from './components/PanelProgramador.vue'
import PanelAvanzado from './components/PanelAvanzado.vue'
import { useCalculadora } from './composables/useCalculadora.js'

const MODOS = [
  { id: 'basico', nombre: 'Básico' },
  { id: 'cientifico', nombre: 'Científico' },
  { id: 'programador', nombre: 'Programador' },
  { id: 'avanzado', nombre: 'Avanzado' },
]

const modo = ref('basico')
const calc = useCalculadora()
</script>

<template>
  <div class="min-h-screen bg-fondo bg-[radial-gradient(circle_at_top,#2a0a3a_0%,#07070d_60%)] px-3 py-6 text-slate-200 sm:px-6">
    <header class="mb-6 text-center">
      <h1 class="text-3xl font-black uppercase tracking-[0.2em] text-neon-pink drop-shadow-[0_0_14px_#ff2bd6] sm:text-4xl">
        Calculadora <span class="text-neon-cyan drop-shadow-[0_0_14px_#00f0ff]">Neón</span>
      </h1>
    </header>
    <main class="mx-auto max-w-4xl space-y-4 rounded-[2rem] border-2 border-neon-pink/40 bg-panel/70 p-4 shadow-[0_0_30px_#ff2bd633] sm:p-6">
      <SelectorModo :modos="MODOS" :activo="modo" @cambiar="modo = $event" />

      <template v-if="modo === 'basico' || modo === 'cientifico'">
        <PantallaCalc
          :expresion="calc.expresionPantalla.value"
          :resultado="calc.resultadoPantalla.value"
          :error="calc.error.value"
          :angulo="modo === 'cientifico' ? calc.angulo.value : ''"
        />
        <div :class="modo === 'cientifico' ? 'grid gap-4 md:grid-cols-2' : 'mx-auto max-w-md'">
          <TecladoCientifico v-if="modo === 'cientifico'" :angulo="calc.angulo.value" @tecla="calc.teclear" />
          <TecladoBasico @tecla="calc.teclear" />
        </div>
      </template>

        <!-- v-show y no v-if: así el programador conserva su valor al cambiar de modo -->
        <PanelProgramador v-show="modo === 'programador'" />

        <PanelAvanzado v-if="modo === 'avanzado'" />
    </main>
  </div>
</template>
