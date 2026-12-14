// =============================================================
// composables/useCalculadora.js · Estado de los modos básico y científico
// expresión, resultado, Ans, error y si se acaba de pulsar =.
// Los componentes NO calculan: llaman a estas funciones.
// =============================================================
import { ref, computed } from 'vue'
import {
  evaluar,
  formatear,
  redondear,
  cerrarParentesis,
  aPantalla,
  cambiarSignoUltimo,
} from '../lib/parser.js'
import { useHistorial } from './useHistorial.js'

// Estado a nivel de módulo (compartido)
const expresion = ref('') // lo que se escribe: siempre con * / -
const resultado = ref('') // último resultado guardado al pulsar =
const ans = ref(0) // valor numérico del último resultado (tecla Ans)
const error = ref('')
const recienCalculado = ref(false)
const angulo = ref('DEG') // 'DEG' o 'RAD'

// Teclas que, después de =, siguen operando con el resultado anterior
const CONTINUAN = /^([+\-*/^!%,E]|mod)/

export function useCalculadora() {
  const historial = useHistorial()

  // Vista previa mientras se escribe. Si la expresión no es válida, no muestra nada.
  const vistaPrevia = computed(() => {
    if (expresion.value === '' || recienCalculado.value) return ''
    try {
      return formatear(evaluar(expresion.value, { angulo: angulo.value, ans: ans.value }))
    } catch {
      return ''
    }
  })

  // Lo que se ve arriba en pequeño (con × ÷ −)
  const expresionPantalla = computed(() => {
    const texto = aPantalla(expresion.value)
    return recienCalculado.value ? `${texto} =` : texto
  })

  // Lo que se ve en grande
  const resultadoPantalla = computed(() => {
    if (recienCalculado.value) return resultado.value
    return vistaPrevia.value
  })

  // Escribe un trozo de texto en la expresión
  function pulsar(texto) {
    error.value = ''
    if (recienCalculado.value) {
      // Después de =: un operador sigue con el resultado; lo demás empieza de cero
      expresion.value = CONTINUAN.test(texto) ? resultado.value : ''
      recienCalculado.value = false
    }
    expresion.value += texto
  }

  // Inserta un número (desde MR o desde el historial)
  function insertarNumero(n) {
    const texto = formatear(n)
    const trozo = n < 0 ? `(${texto})` : texto
    if (recienCalculado.value) {
      error.value = ''
      recienCalculado.value = false
      expresion.value = trozo
      return
    }
    // Si delante hay un número o un ")", se multiplica: 2 MR → 2*5
    const necesitaPor = /[\d.)π]$/.test(expresion.value)
    pulsar((necesitaPor ? '*' : '') + trozo)
  }

  function borrar() {
    expresion.value = ''
    resultado.value = ''
    error.value = ''
    recienCalculado.value = false
  }

  function retroceso() {
    error.value = ''
    if (recienCalculado.value) {
      recienCalculado.value = false
      return
    }
    // Borra nombres completos de una vez: "sin(" o "Ans", no letra a letra
    const nombre = expresion.value.match(/([a-zA-Z]+\d?\(|[a-zA-Z]+)$/)
    const largo = nombre ? nombre[0].length : 1
    expresion.value = expresion.value.slice(0, -largo)
  }

  function cambiarSigno() {
    error.value = ''
    if (recienCalculado.value) {
      expresion.value = resultado.value
      recienCalculado.value = false
    }
    expresion.value = cambiarSignoUltimo(expresion.value)
  }

  function cambiarAngulo() {
    angulo.value = angulo.value === 'DEG' ? 'RAD' : 'DEG'
  }

  function calcular(modo = 'Básico') {
    if (expresion.value === '' || recienCalculado.value) return
    // Al pulsar =, se cierran los paréntesis que falten
    const completa = cerrarParentesis(expresion.value)
    try {
      const valor = redondear(evaluar(completa, { angulo: angulo.value, ans: ans.value }))
      expresion.value = completa
      resultado.value = formatear(valor)
      ans.value = valor
      error.value = ''
      recienCalculado.value = true
      historial.anadir({
        expresion: aPantalla(completa),
        resultado: resultado.value,
        valor,
        modo,
      })
    } catch (e) {
      error.value = e.message
    }
  }

  // Valor numérico que se ve ahora (para MS, M+ y M−)
  function valorActual() {
    if (recienCalculado.value) return ans.value
    try {
      return redondear(evaluar(cerrarParentesis(expresion.value), { angulo: angulo.value, ans: ans.value }))
    } catch {
      return 0
    }
  }

  // Tecla especial → función. Un objeto en lugar de muchos if.
  const ACCIONES = {
    borrar,
    retroceso,
    signo: cambiarSigno,
    igual: calcular,
    angulo: cambiarAngulo,
  }

  // Lo que emiten los teclados llega aquí
  function teclear(valor, modo) {
    if (valor in ACCIONES) ACCIONES[valor](modo)
    else pulsar(valor)
  }

  return {
    expresion,
    resultado,
    ans,
    error,
    angulo,
    recienCalculado,
    vistaPrevia,
    expresionPantalla,
    resultadoPantalla,
    pulsar,
    insertarNumero,
    borrar,
    retroceso,
    cambiarSigno,
    cambiarAngulo,
    calcular,
    valorActual,
    teclear,
  }
}
