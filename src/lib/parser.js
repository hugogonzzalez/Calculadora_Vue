// =============================================================
// lib/parser.js · Analizador de expresiones propio (SIN eval)
// No importa nada de Vue: son funciones JavaScript puras.
// =============================================================
import { mcd, mcm } from './enteros.js'

// ---------- Fase 1: tokenizar ----------
// Convierte el texto en una lista de piezas (tokens):
//   { tipo: 'num', valor: 2.5 }
//   { tipo: 'id',  valor: 'sin' }     nombres de funciones y constantes
//   { tipo: 'op',  valor: '+' }       operadores, paréntesis y coma
const OPERADORES = '+-*/^!%(),'

function esDigito(c) {
  return c >= '0' && c <= '9'
}

function esLetra(c) {
  return /[a-zA-Zπ]/.test(c)
}

export function tokenizar(texto) {
  const tokens = []
  let i = 0

  while (i < texto.length) {
    const c = texto[i]

    // Los espacios se ignoran
    if (c === ' ') {
      i++
      continue
    }

    // Números: 12, 3.5, .5, 1e-7, 2E3
    if (esDigito(c) || (c === '.' && esDigito(texto[i + 1] ?? ''))) {
      let j = i
      while (j < texto.length && (esDigito(texto[j]) || texto[j] === '.')) j++
      // Notación científica: e/E seguida de dígito o de signo y dígito
      if (texto[j] === 'e' || texto[j] === 'E') {
        const sig = texto[j + 1] ?? ''
        const sig2 = texto[j + 2] ?? ''
        if (esDigito(sig)) {
          j += 1
          while (esDigito(texto[j] ?? '')) j++
        } else if ((sig === '+' || sig === '-') && esDigito(sig2)) {
          j += 2
          while (esDigito(texto[j] ?? '')) j++
        }
      }
      const trozo = texto.slice(i, j)
      const valor = Number(trozo)
      if (Number.isNaN(valor)) throw new Error(`Número mal escrito: ${trozo}`)
      tokens.push({ tipo: 'num', valor })
      i = j
      continue
    }

    // π va siempre sola (para que 2π funcione)
    if (c === 'π') {
      tokens.push({ tipo: 'id', valor: 'π' })
      i++
      continue
    }

    // Nombres: sin, sqrt, Ans, mod, log2...
    if (esLetra(c)) {
      let j = i
      while (j < texto.length && /[a-zA-Z]/.test(texto[j])) j++
      let nombre = texto.slice(i, j).toLowerCase()
      // log2 es el único nombre que termina en número
      if (nombre === 'log' && texto[j] === '2') {
        nombre = 'log2'
        j++
      }
      tokens.push({ tipo: 'id', valor: nombre })
      i = j
      continue
    }

    if (OPERADORES.includes(c)) {
      tokens.push({ tipo: 'op', valor: c })
      i++
      continue
    }

    throw new Error(`Carácter no válido: ${c}`)
  }

  return tokens
}

// ---------- Constantes y funciones que entiende el analizador ----------
function constantes(opciones) {
  return {
    π: Math.PI,
    pi: Math.PI,
    e: Math.E,
    ans: opciones.ans ?? 0,
    rand: Math.random(),
  }
}

// Convierte la entrada a radianes si estamos en DEG
function aRadianes(x, op) {
  return op.angulo === 'DEG' ? (x * Math.PI) / 180 : x
}

// Convierte la salida de las inversas a grados si estamos en DEG
function desdeRadianes(x, op) {
  return op.angulo === 'DEG' ? (x * 180) / Math.PI : x
}

// Quita la "basura" de la coma flotante en trigonometría: sin(180) = 1.2e-16 → 0
function limpiar(x) {
  return Math.abs(x) < 1e-14 ? 0 : x
}

function comprobarDominioInversa(x) {
  if (x < -1 || x > 1) throw new Error('Fuera de dominio: el valor debe estar entre −1 y 1')
}

function comprobarEntero(x, nombre) {
  if (!Number.isInteger(x)) throw new Error(`${nombre} solo admite números enteros`)
}

export function factorial(n) {
  if (!Number.isInteger(n) || n < 0) throw new Error('Factorial de un número no entero o negativo')
  if (n > 170) throw new Error('Resultado demasiado grande')
  let r = 1
  for (let i = 2; i <= n; i++) r *= i
  return r
}

function raiz(x, n) {
  if (n === 0) throw new Error('El índice de la raíz no puede ser 0')
  if (x < 0) {
    // Raíz de índice impar de un negativo: nroot(-8, 3) = -2
    if (Number.isInteger(n) && n % 2 !== 0) return -Math.pow(-x, 1 / n)
    throw new Error('Raíz de índice par de un número negativo')
  }
  return Math.pow(x, 1 / n)
}

function log(x, base = 10) {
  if (x <= 0) throw new Error('Logaritmo de cero o de un número negativo')
  if (base <= 0 || base === 1) throw new Error('Base del logaritmo no válida')
  if (base === 10) return Math.log10(x)
  if (base === 2) return Math.log2(x)
  return Math.log(x) / Math.log(base)
}

// Cada función: cuántos argumentos necesita y qué hace
const FUNCIONES = {
  sin: [1, (x, op) => limpiar(Math.sin(aRadianes(x, op)))],
  cos: [1, (x, op) => limpiar(Math.cos(aRadianes(x, op)))],
  tan: [
    1,
    (x, op) => {
      // En grados, tan(90), tan(270)... no existen
      if (op.angulo === 'DEG' && (((x % 180) + 180) % 180) === 90) {
        throw new Error('Tangente no definida en ese ángulo')
      }
      return limpiar(Math.tan(aRadianes(x, op)))
    },
  ],
  asin: [1, (x, op) => (comprobarDominioInversa(x), desdeRadianes(Math.asin(x), op))],
  acos: [1, (x, op) => (comprobarDominioInversa(x), desdeRadianes(Math.acos(x), op))],
  atan: [1, (x, op) => desdeRadianes(Math.atan(x), op)],
  sinh: [1, (x) => Math.sinh(x)],
  cosh: [1, (x) => Math.cosh(x)],
  tanh: [1, (x) => Math.tanh(x)],
  sqrt: [
    1,
    (x) => {
      if (x < 0) throw new Error('Raíz cuadrada de un número negativo')
      return Math.sqrt(x)
    },
  ],
  cbrt: [1, (x) => Math.cbrt(x)],
  nroot: [2, (x, n) => raiz(x, n)],
  log: [1, (x) => log(x, 10)],
  ln: [1, (x) => log(x, Math.E)],
  log2: [1, (x) => log(x, 2)],
  logb: [2, (x, b) => log(x, b)],
  exp: [1, (x) => Math.exp(x)],
  abs: [1, (x) => Math.abs(x)],
  floor: [1, (x) => Math.floor(x)],
  ceil: [1, (x) => Math.ceil(x)],
  round: [1, (x) => Math.round(x)],
  ncr: [
    2,
    (n, r) => {
      comprobarEntero(n, 'nCr')
      comprobarEntero(r, 'nCr')
      if (r < 0 || n < 0 || r > n) throw new Error('nCr necesita 0 ≤ r ≤ n')
      return Math.round(factorial(n) / (factorial(r) * factorial(n - r)))
    },
  ],
  npr: [
    2,
    (n, r) => {
      comprobarEntero(n, 'nPr')
      comprobarEntero(r, 'nPr')
      if (r < 0 || n < 0 || r > n) throw new Error('nPr necesita 0 ≤ r ≤ n')
      return Math.round(factorial(n) / factorial(n - r))
    },
  ],
  mcd: [
    2,
    (a, b) => {
      comprobarEntero(a, 'MCD')
      comprobarEntero(b, 'MCD')
      return mcd(a, b)
    },
  ],
  mcm: [
    2,
    (a, b) => {
      comprobarEntero(a, 'mcm')
      comprobarEntero(b, 'mcm')
      return mcm(a, b)
    },
  ],
}

// ---------- Fase 2: análisis por descenso recursivo ----------
// Una función por nivel de prioridad, de MENOR a MAYOR.
// Cada nivel llama al siguiente:
//   expresion → termino → unario → potencia → postfijo → primario
class Analizador {
  constructor(tokens, opciones) {
    this.tokens = tokens
    this.pos = 0
    this.opciones = opciones
    this.constantes = constantes(opciones)
  }

  // Mira el token actual sin avanzar
  actual() {
    return this.tokens[this.pos]
  }

  // Devuelve el token actual y avanza
  siguiente() {
    return this.tokens[this.pos++]
  }

  // ¿El token actual es el operador indicado?
  es(valor) {
    const t = this.actual()
    return t !== undefined && t.tipo === 'op' && t.valor === valor
  }

  // Nivel 1: sumas y restas  (2 + 3 - 1)
  expresion() {
    let valor = this.termino()
    while (this.es('+') || this.es('-')) {
      const op = this.siguiente().valor
      const derecha = this.termino()
      valor = op === '+' ? valor + derecha : valor - derecha
    }
    return valor
  }

  // Nivel 2: productos, divisiones, mod y multiplicación implícita (4*5, 2π, 2(3+4))
  termino() {
    let valor = this.unario()
    while (true) {
      const t = this.actual()
      if (this.es('*')) {
        this.siguiente()
        valor *= this.unario()
      } else if (this.es('/')) {
        this.siguiente()
        const divisor = this.unario()
        if (divisor === 0) throw new Error('División entre cero')
        valor /= divisor
      } else if (t && t.tipo === 'id' && t.valor === 'mod') {
        this.siguiente()
        const divisor = this.unario()
        if (divisor === 0) throw new Error('División entre cero')
        // Resto con el signo del divisor (como en matemáticas)
        valor = ((valor % divisor) + divisor) % divisor
      } else if (t && (t.tipo === 'num' || t.tipo === 'id' || this.es('('))) {
        // Multiplicación implícita: no hay operador entre los dos factores
        valor *= this.unario()
      } else {
        break
      }
    }
    return valor
  }

  // Nivel 3: signo delante (-x). Llama a potencia, por eso -2^2 = -(2^2) = -4
  unario() {
    if (this.es('-')) {
      this.siguiente()
      return -this.unario()
    }
    if (this.es('+')) {
      this.siguiente()
      return this.unario()
    }
    return this.potencia()
  }

  // Nivel 4: potencia, asociativa por la derecha (2^3^2 = 2^9 = 512)
  potencia() {
    const base = this.postfijo()
    if (this.es('^')) {
      this.siguiente()
      // El exponente vuelve a pasar por unario: permite 2^-1 y la asociatividad derecha
      const exponente = this.unario()
      const r = Math.pow(base, exponente)
      if (Number.isNaN(r)) throw new Error('Potencia no definida (base negativa con exponente decimal)')
      return r
    }
    return base
  }

  // Nivel 5: factorial y porcentaje (5!, 50%)
  postfijo() {
    let valor = this.primario()
    while (this.es('!') || this.es('%')) {
      const op = this.siguiente().valor
      valor = op === '!' ? factorial(valor) : valor / 100
    }
    return valor
  }

  // Nivel 6: número, constante, función con argumentos o paréntesis
  primario() {
    const t = this.siguiente()
    if (t === undefined) throw new Error('Expresión incompleta')

    if (t.tipo === 'num') return t.valor

    if (t.tipo === 'op' && t.valor === '(') {
      const valor = this.expresion()
      if (!this.es(')')) throw new Error('Paréntesis sin cerrar')
      this.siguiente()
      return valor
    }

    if (t.tipo === 'id') {
      const nombre = t.valor
      if (nombre in this.constantes) return this.constantes[nombre]

      if (nombre in FUNCIONES) {
        const [numArgs, fn] = FUNCIONES[nombre]
        if (!this.es('(')) throw new Error(`Falta «(» después de ${nombre}`)
        this.siguiente()
        const args = [this.expresion()]
        while (this.es(',')) {
          this.siguiente()
          args.push(this.expresion())
        }
        if (!this.es(')')) throw new Error('Paréntesis sin cerrar')
        this.siguiente()
        if (args.length !== numArgs) {
          throw new Error(`${nombre} necesita ${numArgs} argumento${numArgs > 1 ? 's' : ''}`)
        }
        // Las funciones de 1 argumento reciben además las opciones (DEG/RAD)
        return numArgs === 1 ? fn(args[0], this.opciones) : fn(...args)
      }

      if (nombre === 'mod') throw new Error('Expresión incompleta')
      throw new Error(`Función desconocida: ${nombre}`)
    }

    if (t.tipo === 'op' && t.valor === ')') throw new Error('Paréntesis sin abrir')
    throw new Error(`Símbolo inesperado: ${t.valor}`)
  }
}

/**
 * Evalúa una expresión matemática escrita como texto.
 * @param {string} texto   p. ej. "2+3*sin(30)"
 * @param {object} opciones { angulo: 'DEG' | 'RAD', ans: número }
 * @returns {number} el resultado. Si hay un error, lanza un Error en castellano.
 */
export function evaluar(texto, opciones = {}) {
  const op = { angulo: 'DEG', ans: 0, ...opciones }
  const tokens = tokenizar(String(texto))
  if (tokens.length === 0) throw new Error('Expresión incompleta')

  const analizador = new Analizador(tokens, op)
  const resultado = analizador.expresion()

  // Si sobran tokens, la expresión está mal formada
  const sobra = analizador.actual()
  if (sobra !== undefined) {
    if (sobra.tipo === 'op' && sobra.valor === ')') throw new Error('Paréntesis sin abrir')
    if (sobra.tipo === 'op' && sobra.valor === ',') throw new Error('Coma fuera de una función')
    throw new Error(`Símbolo inesperado: ${sobra.valor}`)
  }
  if (!Number.isFinite(resultado)) throw new Error('Resultado demasiado grande')
  return resultado
}

// ---------- Utilidades de presentación (también funciones puras) ----------

// Redondea a 12 cifras significativas y convierte en 0 lo casi nulo
export function redondear(n) {
  if (Math.abs(n) < 1e-12) return 0
  return Number(n.toPrecision(12))
}

// Número → texto para la pantalla
export function formatear(n) {
  return String(redondear(n))
}

// Añade los ")" que falten al final: "sin(30" → "sin(30)"
export function cerrarParentesis(texto) {
  const abiertos = (texto.match(/\(/g) || []).length
  const cerrados = (texto.match(/\)/g) || []).length
  return texto + ')'.repeat(Math.max(0, abiertos - cerrados))
}

// Conversión expresión ↔ pantalla con un mapa, sin repetir if
const A_PANTALLA = {
  '*': '×',
  '/': '÷',
  '-': '−',
  sqrt: '√',
  cbrt: '∛',
  asin: 'sin⁻¹',
  acos: 'cos⁻¹',
  atan: 'tan⁻¹',
  mod: ' mod ',
  ncr: 'nCr',
  npr: 'nPr',
  ans: 'Ans',
}

export function aPantalla(texto) {
  return texto.replace(/sqrt|cbrt|asin|acos|atan|mod|ncr|npr|ans|[*/-]/gi, (trozo) => A_PANTALLA[trozo.toLowerCase()])
}

// El ± cambia el signo del último número: 5 → (-5) y (-5) → 5
export function cambiarSignoUltimo(texto) {
  const negativo = texto.match(/\(-(\d*\.?\d+(?:e[+-]?\d+)?|\d+\.)\)$/i)
  if (negativo) return texto.slice(0, -negativo[0].length) + negativo[1]

  const numero = texto.match(/(\d*\.?\d+(?:e[+-]?\d+)?|\d+\.)$/i)
  if (numero) return texto.slice(0, -numero[0].length) + '(-' + numero[1] + ')'

  return texto
}
