// =============================================================
// composables/useMemoria.js · Memoria compartida (MC, MR, M+, M−, MS)
// El estado está FUERA de la función (a nivel de módulo): todos los
// componentes que llamen a useMemoria() reciben el MISMO ref.
// =============================================================
import { ref, computed } from 'vue'

const valor = ref(0)

export function useMemoria() {
  const hayMemoria = computed(() => valor.value !== 0)

  function limpiar() {
    valor.value = 0
  }
  function guardar(n) {
    valor.value = n
  }
  function sumar(n) {
    valor.value += n
  }
  function restar(n) {
    valor.value -= n
  }

  return { valor, hayMemoria, limpiar, guardar, sumar, restar }
}
