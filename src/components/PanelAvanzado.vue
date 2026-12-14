<script setup>
// Modo avanzado: cinco tarjetas. Cada campo usa v-model y los resultados
// salen de un computed que llama a una función de lib/. No hay botón «Calcular».
import { ref, computed } from 'vue'
import { calcularEstadistica } from '../lib/estadistica.js'
import { resolverSegundoGrado, resolverSistema } from '../lib/ecuaciones.js'
import { analizarEnteros } from '../lib/enteros.js'
import { CATEGORIAS, convertir } from '../lib/unidades.js'
import { formatear } from '../lib/parser.js'

const emit = defineEmits(['registrar'])

// Para mostrar números redondeados a 12 cifras
const f = formatear

// ---------- 1. Estadística ----------
const lista = ref('4, 8, 15, 16, 23, 42, 8')
const estadistica = computed(() => calcularEstadistica(lista.value))

// ---------- 2. Ecuación de 2º grado ----------
const eq = ref({ a: 1, b: -3, c: 2 })
const segundoGrado = computed(() => resolverSegundoGrado(eq.value.a, eq.value.b, eq.value.c))

const textoSegundoGrado = computed(() => {
  const r = segundoGrado.value
  if (r.aviso) return ''
  const textos = {
    infinitas: () => '0 = 0: cualquier x es solución',
    'sin-solucion': () => 'No tiene solución',
    lineal: () => `Ecuación lineal (a = 0): x = ${f(r.x)}`,
    reales: () => `x₁ = ${f(r.x1)}   ·   x₂ = ${f(r.x2)}`,
    doble: () => `Raíz doble: x = ${f(r.x)}`,
    complejas: () => `x = ${f(r.re)} ± ${f(r.im)}i`,
  }
  return textos[r.tipo]()
})

// ---------- 3. Sistema 2×2 ----------
const sis = ref({ a1: 1, b1: 1, c1: 3, a2: 1, b2: -1, c2: 1 })
const sistema = computed(() => {
  const s = sis.value
  return resolverSistema(s.a1, s.b1, s.c1, s.a2, s.b2, s.c2)
})
const TEXTO_SISTEMA = {
  indeterminado: 'Compatible indeterminado: infinitas soluciones',
  incompatible: 'Incompatible: no tiene solución',
}

// ---------- 4. Números enteros ----------
const ent = ref({ a: 84, b: 36 })
const enteros = computed(() => analizarEnteros(ent.value.a, ent.value.b))

// ---------- 5. Conversor ----------
const conv = ref({ categoria: 'longitud', valor: 1, de: 'mi', a: 'km' })
const unidadesCategoria = computed(() => Object.keys(CATEGORIAS[conv.value.categoria].unidades))
const conversion = computed(() => convertir(conv.value.valor, conv.value.categoria, conv.value.de, conv.value.a))

// Al cambiar de categoría, elige las dos primeras unidades
function cambiarCategoria() {
  const [primera, segunda] = Object.keys(CATEGORIAS[conv.value.categoria].unidades)
  conv.value.de = primera
  conv.value.a = segunda
}

// Botón para guardar un resultado en el historial (no recalcula nada)
function registrar(expresion, resultado, valor = Number(resultado)) {
  emit('registrar', { expresion, resultado, valor, modo: 'Avanzado' })
}

const claseCampo =
  'w-full min-w-0 rounded-xl border-2 border-slate-700 bg-black/50 px-3 py-2 font-mono text-neon-cyan focus:border-neon-cyan focus:outline-none focus:shadow-[0_0_10px_#00f0ff66]'
</script>

<template>
  <div class="grid gap-4 md:grid-cols-2">
    <!-- 1. Estadística -->
    <section class="tarjeta">
      <h2 class="titulo text-neon-pink">Estadística</h2>
      <label class="etiqueta" for="lista">Números separados por comas o espacios</label>
      <input id="lista" v-model="lista" :class="claseCampo" type="text" inputmode="decimal" />
      <p v-if="estadistica.aviso" class="aviso">⚠ {{ estadistica.aviso }}</p>
      <dl v-else class="resultados">
        <dt>n</dt><dd>{{ estadistica.n }}</dd>
        <dt>Suma</dt><dd>{{ f(estadistica.suma) }}</dd>
        <dt>Media</dt><dd>{{ f(estadistica.media) }}</dd>
        <dt>Mediana</dt><dd>{{ f(estadistica.mediana) }}</dd>
        <dt>Moda</dt><dd>{{ estadistica.moda.length ? estadistica.moda.map(f).join(', ') : 'No hay moda' }}</dd>
        <dt>Mínimo</dt><dd>{{ f(estadistica.minimo) }}</dd>
        <dt>Máximo</dt><dd>{{ f(estadistica.maximo) }}</dd>
        <dt>Rango</dt><dd>{{ f(estadistica.rango) }}</dd>
        <dt>Varianza (población)</dt><dd>{{ f(estadistica.varPob) }}</dd>
        <dt>Desv. típica (población)</dt><dd>{{ f(estadistica.desvPob) }}</dd>
        <dt>Varianza (muestra)</dt><dd>{{ estadistica.varMuestra === null ? '— (n = 1)' : f(estadistica.varMuestra) }}</dd>
        <dt>Desv. típica (muestra)</dt><dd>{{ estadistica.desvMuestra === null ? '— (n = 1)' : f(estadistica.desvMuestra) }}</dd>
      </dl>
      <button
        v-if="!estadistica.aviso"
        type="button"
        class="boton-historial"
        @click="registrar(`media(${lista})`, f(estadistica.media))"
      >
        + Media al historial
      </button>
    </section>

    <!-- 2. Ecuación de 2º grado -->
    <section class="tarjeta">
      <h2 class="titulo text-neon-green">Ecuación de 2º grado</h2>
      <p class="etiqueta">ax² + bx + c = 0</p>
      <div class="grid grid-cols-3 gap-2">
        <label v-for="k in ['a', 'b', 'c']" :key="k" class="etiqueta">
          {{ k }}
          <input v-model.number="eq[k]" :class="claseCampo" type="number" step="any" />
        </label>
      </div>
      <p v-if="segundoGrado.aviso" class="aviso">⚠ {{ segundoGrado.aviso }}</p>
      <template v-else>
        <dl class="resultados">
          <template v-if="segundoGrado.discriminante !== undefined">
            <dt>Discriminante</dt><dd>{{ f(segundoGrado.discriminante) }}</dd>
          </template>
          <template v-if="segundoGrado.vertice">
            <dt>Vértice</dt><dd>({{ f(segundoGrado.vertice.x) }}, {{ f(segundoGrado.vertice.y) }})</dd>
          </template>
        </dl>
        <p class="destacado">{{ textoSegundoGrado }}</p>
        <button
          type="button"
          class="boton-historial"
          @click="registrar(`${eq.a}x² + ${eq.b}x + ${eq.c} = 0`, textoSegundoGrado, NaN)"
        >
          + Al historial
        </button>
      </template>
    </section>

    <!-- 3. Sistema 2×2 -->
    <section class="tarjeta">
      <h2 class="titulo text-neon-yellow">Sistema 2×2 (Cramer)</h2>
      <div v-for="fila in [1, 2]" :key="fila" class="mb-2 grid grid-cols-[1fr_auto_1fr_auto_1fr] items-center gap-1 font-mono text-sm text-slate-300">
        <input v-model.number="sis['a' + fila]" :class="claseCampo" type="number" step="any" :aria-label="`a${fila}`" />
        <span>x +</span>
        <input v-model.number="sis['b' + fila]" :class="claseCampo" type="number" step="any" :aria-label="`b${fila}`" />
        <span>y =</span>
        <input v-model.number="sis['c' + fila]" :class="claseCampo" type="number" step="any" :aria-label="`c${fila}`" />
      </div>
      <p v-if="sistema.aviso" class="aviso">⚠ {{ sistema.aviso }}</p>
      <template v-else>
        <dl class="resultados">
          <dt>Determinante</dt><dd>{{ f(sistema.det) }}</dd>
        </dl>
        <p v-if="sistema.tipo === 'determinado'" class="destacado">x = {{ f(sistema.x) }} · y = {{ f(sistema.y) }}</p>
        <p v-else class="destacado">{{ TEXTO_SISTEMA[sistema.tipo] }}</p>
      </template>
    </section>

    <!-- 4. Números enteros -->
    <section class="tarjeta">
      <h2 class="titulo text-neon-cyan">Números enteros</h2>
      <div class="grid grid-cols-2 gap-2">
        <label class="etiqueta">a <input v-model.number="ent.a" :class="claseCampo" type="number" step="1" /></label>
        <label class="etiqueta">b <input v-model.number="ent.b" :class="claseCampo" type="number" step="1" /></label>
      </div>
      <p v-if="enteros.aviso" class="aviso">⚠ {{ enteros.aviso }}</p>
      <template v-else>
        <dl class="resultados">
          <dt>MCD</dt><dd>{{ enteros.mcd }}</dd>
          <dt>mcm</dt><dd>{{ enteros.mcm }}</dd>
          <dt>a ÷ b</dt>
          <dd>{{ enteros.cociente === null ? 'No se puede dividir entre 0' : `cociente ${enteros.cociente}, resto ${enteros.resto}` }}</dd>
          <dt>¿a es primo?</dt><dd>{{ enteros.aEsPrimo ? 'Sí' : 'No' }}</dd>
          <dt>¿b es primo?</dt><dd>{{ enteros.bEsPrimo ? 'Sí' : 'No' }}</dd>
        </dl>
        <p class="destacado">{{ enteros.factoresA }}</p>
        <p class="destacado">{{ enteros.factoresB }}</p>
        <button type="button" class="boton-historial" @click="registrar(`MCD(${ent.a}, ${ent.b})`, String(enteros.mcd))">
          + MCD al historial
        </button>
      </template>
    </section>

    <!-- 5. Conversor -->
    <section class="tarjeta md:col-span-2">
      <h2 class="titulo text-neon-orange">Conversor de unidades</h2>
      <div class="grid gap-2 sm:grid-cols-4">
        <label class="etiqueta">
          Categoría
          <select v-model="conv.categoria" :class="claseCampo" @change="cambiarCategoria">
            <option v-for="(c, clave) in CATEGORIAS" :key="clave" :value="clave">{{ c.nombre }}</option>
          </select>
        </label>
        <label class="etiqueta">
          Valor
          <input v-model.number="conv.valor" :class="claseCampo" type="number" step="any" />
        </label>
        <label class="etiqueta">
          De
          <select v-model="conv.de" :class="claseCampo">
            <option v-for="u in unidadesCategoria" :key="u" :value="u">{{ u }}</option>
          </select>
        </label>
        <label class="etiqueta">
          A
          <select v-model="conv.a" :class="claseCampo">
            <option v-for="u in unidadesCategoria" :key="u" :value="u">{{ u }}</option>
          </select>
        </label>
      </div>
      <p v-if="conversion.aviso" class="aviso">⚠ {{ conversion.aviso }}</p>
      <template v-else>
        <p class="destacado">{{ conv.valor }} {{ conv.de }} = {{ f(conversion.resultado) }} {{ conv.a }}</p>
        <ul class="mt-2 grid gap-1 font-mono text-sm sm:grid-cols-2 lg:grid-cols-3">
          <li v-for="u in conversion.todas" :key="u.simbolo" class="flex justify-between gap-2 rounded-lg bg-white/5 px-3 py-1">
            <span class="text-slate-400" :title="u.nombre">{{ u.simbolo }}</span>
            <span class="break-all text-right text-neon-cyan">{{ f(u.valor) }}</span>
          </li>
        </ul>
        <button
          type="button"
          class="boton-historial"
          @click="registrar(`${conv.valor} ${conv.de} → ${conv.a}`, f(conversion.resultado))"
        >
          + Al historial
        </button>
      </template>
    </section>
  </div>
</template>

<style scoped>
/* @apply permite reutilizar clases de Tailwind dentro del componente */
.tarjeta {
  @apply rounded-3xl border-2 border-slate-800 bg-panel/80 p-4 shadow-[0_0_16px_#ff2bd622];
}
.titulo {
  @apply mb-3 text-lg font-bold uppercase tracking-wider;
}
.etiqueta {
  @apply mb-1 block text-xs text-slate-400;
}
.resultados {
  @apply mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 font-mono text-sm;
}
.resultados dt {
  @apply text-slate-400;
}
.resultados dd {
  @apply break-words text-right text-neon-cyan;
}
.destacado {
  @apply mt-3 font-mono text-lg font-bold text-neon-green;
}
.aviso {
  @apply mt-3 rounded-xl border border-neon-orange/60 px-3 py-2 text-sm text-neon-orange;
}
.boton-historial {
  @apply mt-3 rounded-full border border-neon-violet px-3 py-1 text-xs text-neon-violet transition hover:bg-neon-violet/15 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-violet;
}
</style>
