<script setup>
// Modo programador: funciona como una calculadora de bolsillo.
// Guarda el valor actual, el acumulado y la operación pendiente,
// pero TODAS las cuentas las hace lib/programador.js.
import { ref, computed } from 'vue'
import BotonCalc from './BotonCalc.vue'
import {
  BASES,
  TAMANOS,
  enBase,
  digitoValido,
  anadirDigito,
  quitarDigito,
  operar,
  operarUnario,
  invertirBit,
  leerBit,
  cambiarTamano,
  conSigno,
  desdeNumero,
} from '../lib/programador.js'

defineProps({
  memoria: { type: Boolean, default: false },
})

const emit = defineEmits(['registrar'])

const valor = ref(0n) // valor actual (BigInt sin signo)
const acumulado = ref(null) // primer operando
const operacion = ref(null) // operación pendiente
const base = ref(16)
const bits = ref(8)
const nuevoNumero = ref(true) // el próximo dígito empieza un número nuevo
const error = ref('')

const SIMBOLOS = { '+': '+', '-': '−', '*': '×', '/': '÷' }

const nombreBase = computed(() => BASES.find((b) => b.base === base.value).nombre)

// Las 4 filas: HEX, DEC, OCT y BIN a la vez
const filas = computed(() =>
  BASES.map((b) => ({ ...b, texto: enBase(valor.value, b.base, bits.value) })),
)

// Panel de bits, del más alto al más bajo, en grupos de 4
const gruposBits = computed(() => {
  const grupos = []
  for (let alto = bits.value - 1; alto >= 0; alto -= 4) {
    const grupo = []
    for (let pos = alto; pos > alto - 4; pos--) {
      grupo.push({ pos, encendido: leerBit(valor.value, pos) })
    }
    grupos.push(grupo)
  }
  return grupos
})

const textoPendiente = computed(() =>
  operacion.value === null
    ? ' '
    : `${enBase(acumulado.value, base.value, bits.value)} ${SIMBOLOS[operacion.value] ?? operacion.value}`,
)

const DIGITOS = ['A', 'B', 'C', 'D', 'E', 'F', '7', '8', '9', '4', '5', '6', '1', '2', '3', '0']
const BINARIAS = [
  { etiqueta: '+', valor: '+' },
  { etiqueta: '−', valor: '-' },
  { etiqueta: '×', valor: '*' },
  { etiqueta: '÷', valor: '/' },
  { etiqueta: 'mod', valor: 'mod' },
  { etiqueta: 'AND', valor: 'AND' },
  { etiqueta: 'OR', valor: 'OR' },
  { etiqueta: 'XOR', valor: 'XOR' },
  { etiqueta: 'NAND', valor: 'NAND' },
  { etiqueta: 'NOR', valor: 'NOR' },
  { etiqueta: '<<', valor: '<<' },
  { etiqueta: '>>', valor: '>>' },
]
const UNARIAS = ['NOT', 'NEG', 'ROL', 'ROR']

function pulsarDigito(d) {
  error.value = ''
  if (nuevoNumero.value) {
    valor.value = 0n
    nuevoNumero.value = false
  }
  valor.value = anadirDigito(valor.value, d, base.value, bits.value)
}

// Resuelve la operación pendiente (si hay) y devuelve true si todo fue bien
function resolverPendiente() {
  if (operacion.value === null) return true
  const a = acumulado.value
  const b = valor.value
  const op = operacion.value
  try {
    valor.value = operar(a, b, op, bits.value)
    emit('registrar', {
      expresion: `${enBase(a, base.value, bits.value)} ${SIMBOLOS[op] ?? op} ${enBase(b, base.value, bits.value)} (${nombreBase.value})`,
      resultado: enBase(valor.value, base.value, bits.value),
      valor: Number(conSigno(valor.value, bits.value)),
      modo: 'Programador',
    })
    return true
  } catch (e) {
    error.value = e.message
    return false
  } finally {
    operacion.value = null
    acumulado.value = null
  }
}

function pulsarOperacion(op) {
  error.value = ''
  // Encadenar: 3 + 4 + → primero resuelve 3 + 4
  if (operacion.value !== null && !nuevoNumero.value) {
    if (!resolverPendiente()) return
  }
  acumulado.value = valor.value
  operacion.value = op
  nuevoNumero.value = true
}

function pulsarUnaria(op) {
  error.value = ''
  const antes = valor.value
  valor.value = operarUnario(valor.value, op, bits.value)
  nuevoNumero.value = true
  emit('registrar', {
    expresion: `${op} ${enBase(antes, base.value, bits.value)} (${nombreBase.value})`,
    resultado: enBase(valor.value, base.value, bits.value),
    valor: Number(conSigno(valor.value, bits.value)),
    modo: 'Programador',
  })
}

function igual() {
  resolverPendiente()
  nuevoNumero.value = true
}

function borrarTodo() {
  valor.value = 0n
  acumulado.value = null
  operacion.value = null
  nuevoNumero.value = true
  error.value = ''
}

function borrarEntrada() {
  valor.value = 0n
  error.value = ''
}

function retroceso() {
  error.value = ''
  valor.value = quitarDigito(valor.value, base.value, bits.value)
}

function elegirTamano(nuevo) {
  bits.value = nuevo
  valor.value = cambiarTamano(valor.value, nuevo)
  if (acumulado.value !== null) acumulado.value = cambiarTamano(acumulado.value, nuevo)
}

function pulsarBit(pos) {
  valor.value = invertirBit(valor.value, pos)
  nuevoNumero.value = false
}

// --- Para App.vue (memoria, historial y teclado físico) ---
function valorNumero() {
  return Number(conSigno(valor.value, bits.value))
}

function cargar(numero) {
  valor.value = desdeNumero(numero, bits.value)
  nuevoNumero.value = true
  error.value = ''
}

// Mapa tecla física → acción. Devuelve true si la tecla se ha usado.
const TECLAS_OPERACION = { '+': '+', '-': '-', '*': '*', '/': '/', '%': 'mod', '&': 'AND', '|': 'OR', '^': 'XOR', '~': 'NOT' }

function teclaFisica(tecla) {
  const t = tecla.length === 1 ? tecla.toUpperCase() : tecla
  if (/^[0-9A-F]$/.test(t)) {
    if (digitoValido(t, base.value)) pulsarDigito(t)
    return true
  }
  if (t in TECLAS_OPERACION) {
    const op = TECLAS_OPERACION[t]
    if (op === 'NOT') pulsarUnaria(op)
    else pulsarOperacion(op)
    return true
  }
  if (t === 'Enter' || t === '=') {
    igual()
    return true
  }
  if (t === 'Backspace') {
    retroceso()
    return true
  }
  if (t === 'Escape') {
    borrarTodo()
    return true
  }
  return false
}

defineExpose({ valorNumero, cargar, teclaFisica })
</script>

<template>
  <div class="space-y-4">
    <!-- Pantalla del programador -->
    <div class="rounded-3xl border-2 border-neon-cyan/60 bg-black/60 p-4 font-mono shadow-[0_0_20px_#00f0ff44]">
      <div class="flex h-5 items-center justify-between text-xs font-bold">
        <span class="text-neon-violet drop-shadow-[0_0_6px_#b026ff]">{{ memoria ? 'M' : '' }}</span>
        <span class="text-slate-400">{{ textoPendiente }}</span>
      </div>
      <p
        aria-live="polite"
        class="min-h-10 break-all text-right text-3xl font-bold"
        :class="error ? 'text-lg text-neon-orange' : 'text-neon-cyan drop-shadow-[0_0_10px_#00f0ff]'"
      >
        {{ error || enBase(valor, base, bits) }}
      </p>
      <!-- Filas de bases: al pulsar una, se escribe en esa base -->
      <div class="mt-3 space-y-1">
        <button
          v-for="f in filas"
          :key="f.nombre"
          type="button"
          class="flex w-full items-start gap-3 rounded-xl px-2 py-1 text-left text-sm transition hover:bg-white/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-cyan"
          :class="f.base === base ? 'bg-neon-cyan/10 text-neon-cyan' : 'text-slate-400'"
          :aria-pressed="f.base === base"
          @click="base = f.base"
        >
          <span class="w-10 shrink-0 font-bold">{{ f.nombre }}</span>
          <span class="break-all">{{ f.texto }}</span>
        </button>
      </div>
    </div>

    <!-- Tamaño de palabra -->
    <div class="grid grid-cols-4 gap-2">
      <button
        v-for="t in TAMANOS"
        :key="t.nombre"
        type="button"
        class="rounded-full border-2 py-1 text-xs font-bold transition active:scale-95 focus:outline-none focus-visible:ring-4 focus-visible:ring-neon-yellow"
        :class="t.bits === bits ? 'border-neon-yellow text-neon-yellow shadow-[0_0_12px_#f5ff0088]' : 'border-slate-700 text-slate-400 hover:text-neon-yellow'"
        @click="elegirTamano(t.bits)"
      >
        {{ t.nombre }}
      </button>
    </div>

    <!-- Panel de bits -->
    <div class="flex flex-wrap justify-center gap-x-3 gap-y-2" aria-label="Panel de bits">
      <div v-for="(grupo, i) in gruposBits" :key="i" class="flex gap-0.5">
        <button
          v-for="b in grupo"
          :key="b.pos"
          type="button"
          class="flex w-6 flex-col items-center rounded font-mono focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-green"
          :title="`Bit ${b.pos}`"
          :aria-label="`Bit ${b.pos}: ${b.encendido ? 1 : 0}`"
          @click="pulsarBit(b.pos)"
        >
          <span class="text-base font-bold" :class="b.encendido ? 'text-neon-green drop-shadow-[0_0_6px_#39ff14]' : 'text-slate-600'">
            {{ b.encendido ? 1 : 0 }}
          </span>
          <span class="text-[9px] text-slate-500">{{ b.pos }}</span>
        </button>
      </div>
    </div>

    <!-- Operaciones -->
    <div class="grid grid-cols-4 gap-2">
      <BotonCalc v-for="u in UNARIAS" :key="u" :etiqueta="u" tipo="funcion" class="text-sm" @pulsar="pulsarUnaria(u)" />
      <BotonCalc
        v-for="b in BINARIAS"
        :key="b.valor"
        :etiqueta="b.etiqueta"
        :tipo="['AND', 'OR', 'XOR', 'NAND', 'NOR', '<<', '>>'].includes(b.valor) ? 'funcion' : 'operador'"
        class="text-sm"
        @pulsar="pulsarOperacion(b.valor)"
      />
    </div>

    <!-- Dígitos -->
    <div class="grid grid-cols-4 gap-2">
      <BotonCalc etiqueta="C" tipo="borrar" @pulsar="borrarTodo" />
      <BotonCalc etiqueta="CE" tipo="borrar" @pulsar="borrarEntrada" />
      <BotonCalc etiqueta="⌫" tipo="borrar" @pulsar="retroceso" />
      <BotonCalc etiqueta="=" tipo="igual" @pulsar="igual" />
      <BotonCalc
        v-for="d in DIGITOS"
        :key="d"
        :etiqueta="d"
        tipo="numero"
        :desactivado="!digitoValido(d, base)"
        @pulsar="pulsarDigito(d)"
      />
    </div>
  </div>
</template>
