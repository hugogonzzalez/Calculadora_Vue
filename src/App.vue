<script setup>
// App.vue: guarda el modo activo, reparte la página y conecta
// los componentes (que emiten eventos) con los composables (que deciden).
import { ref, onMounted, onUnmounted } from 'vue'
import SelectorModo from './components/SelectorModo.vue'
import PantallaCalc from './components/PantallaCalc.vue'
import TecladoBasico from './components/TecladoBasico.vue'
import TecladoCientifico from './components/TecladoCientifico.vue'
import PanelProgramador from './components/PanelProgramador.vue'
import PanelAvanzado from './components/PanelAvanzado.vue'
import PanelMemoria from './components/PanelMemoria.vue'
import PanelHistorial from './components/PanelHistorial.vue'
import { useCalculadora } from './composables/useCalculadora.js'
import { useMemoria } from './composables/useMemoria.js'
import { useHistorial } from './composables/useHistorial.js'

const MODOS = [
  { id: 'basico', nombre: 'Básico' },
  { id: 'cientifico', nombre: 'Científico' },
  { id: 'programador', nombre: 'Programador' },
  { id: 'avanzado', nombre: 'Avanzado' },
]

const modo = ref('basico')
const calc = useCalculadora()
const memoria = useMemoria()
const historial = useHistorial()

// Referencia al panel programador para leer y cargar su valor
const programador = ref(null)

function nombreModo() {
  return MODOS.find((m) => m.id === modo.value).nombre
}

function alTeclear(valor) {
  calc.teclear(valor, nombreModo())
}

// ---------- Memoria (compartida por todos los modos) ----------
// Valor que se ve ahora mismo, según el modo
function valorVisible() {
  return modo.value === 'programador' ? programador.value.valorNumero() : calc.valorActual()
}

const ACCIONES_MEMORIA = {
  mc: () => memoria.limpiar(),
  ms: () => memoria.guardar(valorVisible()),
  mmas: () => memoria.sumar(valorVisible()),
  mmenos: () => memoria.restar(valorVisible()),
  mr: () => usarNumero(memoria.valor.value),
}

function alPulsarMemoria(accion) {
  ACCIONES_MEMORIA[accion]()
}

// Lleva un número (de MR o del historial) al modo activo
function usarNumero(n) {
  if (!Number.isFinite(n)) return
  if (modo.value === 'programador') programador.value.cargar(n)
  else calc.insertarNumero(n)
}

// ---------- Historial ----------
function alElegirHistorial(entrada) {
  // En el modo avanzado no hay expresión: se pasa al básico
  if (modo.value === 'avanzado') modo.value = 'basico'
  usarNumero(entrada.valor)
}

// ---------- Teclado físico ----------
const TECLAS_QUE_ESCRIBEN = '0123456789.+-*/^()%!,'

const TECLAS_ESPECIALES = {
  Enter: () => calc.calcular(nombreModo()),
  '=': () => calc.calcular(nombreModo()),
  Backspace: () => calc.retroceso(),
  Escape: () => calc.borrar(),
}

function alPulsarTecla(evento) {
  // No capturamos las teclas si se está escribiendo en un campo (modo avanzado)
  const etiqueta = evento.target.tagName
  if (etiqueta === 'INPUT' || etiqueta === 'SELECT' || etiqueta === 'TEXTAREA') return
  if (evento.ctrlKey || evento.metaKey || evento.altKey) return
  if (modo.value === 'avanzado') return

  const tecla = evento.key
  let usada = false

  if (modo.value === 'programador') {
    usada = programador.value.teclaFisica(tecla)
  } else if (TECLAS_QUE_ESCRIBEN.includes(tecla)) {
    calc.pulsar(tecla)
    usada = true
  } else if (tecla in TECLAS_ESPECIALES) {
    TECLAS_ESPECIALES[tecla]()
    usada = true
  }

  // Evita, por ejemplo, que Enter también «haga clic» en el botón con foco
  if (usada) evento.preventDefault()
}

onMounted(() => window.addEventListener('keydown', alPulsarTecla))
onUnmounted(() => window.removeEventListener('keydown', alPulsarTecla))
</script>

<template>
  <div class="min-h-screen overflow-x-hidden bg-fondo bg-[radial-gradient(circle_at_top,#2a0a3a_0%,#07070d_60%)] px-3 py-6 text-slate-200 sm:px-6">
    <header class="mb-6 text-center">
      <h1 class="text-3xl font-black uppercase tracking-[0.2em] text-neon-pink drop-shadow-[0_0_14px_#ff2bd6] sm:text-4xl">
        Calculadora <span class="text-neon-cyan drop-shadow-[0_0_14px_#00f0ff]">Neón</span>
      </h1>
    </header>

    <main class="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
      <!-- Columna principal: la calculadora -->
      <div class="min-w-0 space-y-4 rounded-[2rem] border-2 border-neon-pink/40 bg-panel/70 p-4 shadow-[0_0_30px_#ff2bd633] sm:p-6">
        <SelectorModo :modos="MODOS" :activo="modo" @cambiar="modo = $event" />

        <template v-if="modo === 'basico' || modo === 'cientifico'">
          <PantallaCalc
            :expresion="calc.expresionPantalla.value"
            :resultado="calc.resultadoPantalla.value"
            :error="calc.error.value"
            :memoria="memoria.hayMemoria.value"
            :angulo="modo === 'cientifico' ? calc.angulo.value : ''"
          />
          <div :class="modo === 'cientifico' ? 'grid gap-4 md:grid-cols-2' : 'mx-auto max-w-md'">
            <TecladoCientifico v-if="modo === 'cientifico'" :angulo="calc.angulo.value" @tecla="alTeclear" />
            <TecladoBasico @tecla="alTeclear" />
          </div>
        </template>

        <!-- v-show y no v-if: así el programador conserva su valor al cambiar de modo -->
        <PanelProgramador
          v-show="modo === 'programador'"
          ref="programador"
          :memoria="memoria.hayMemoria.value"
          @registrar="historial.anadir"
        />

        <PanelAvanzado v-if="modo === 'avanzado'" @registrar="historial.anadir" />
      </div>

      <!-- Paneles laterales: en móvil pasan debajo -->
      <aside class="min-w-0 space-y-4">
        <PanelMemoria :valor="memoria.valor.value" @accion="alPulsarMemoria" />
        <PanelHistorial
          :entradas="historial.entradas.value"
          @elegir="alElegirHistorial"
          @borrar="historial.borrar"
        />
      </aside>
    </main>
  </div>
</template>
