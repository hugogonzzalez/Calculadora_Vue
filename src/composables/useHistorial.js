// =============================================================
// composables/useHistorial.js · Últimas 50 operaciones de todos los modos
// Estado a nivel de módulo: compartido por toda la aplicación.
// =============================================================
import { ref, computed } from 'vue'

const MAXIMO = 50
const entradas = ref([])
let siguienteId = 1

export function useHistorial() {
  const vacio = computed(() => entradas.value.length === 0)

  // entrada: { expresion, resultado (texto), valor (Number), modo }
  function anadir(entrada) {
    // unshift: la más reciente arriba
    entradas.value.unshift({ id: siguienteId++, ...entrada })
    if (entradas.value.length > MAXIMO) entradas.value.length = MAXIMO
  }

  function borrar() {
    entradas.value = []
  }

  return { entradas, vacio, anadir, borrar }
}
