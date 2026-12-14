// =============================================================
// lib/enteros.js · Números enteros: MCD, mcm, primos y factores
// Funciones puras, sin Vue.
// =============================================================

export function esEnteroValido(x) {
  return typeof x === 'number' && Number.isSafeInteger(x)
}

// Máximo común divisor (algoritmo de Euclides)
export function mcd(a, b) {
  a = Math.abs(a)
  b = Math.abs(b)
  while (b !== 0) {
    ;[a, b] = [b, a % b]
  }
  return a
}

// Mínimo común múltiplo
export function mcm(a, b) {
  if (a === 0 || b === 0) return 0
  return Math.abs(a * b) / mcd(a, b)
}

export function esPrimo(n) {
  if (n < 2) return false
  if (n % 2 === 0) return n === 2
  for (let d = 3; d * d <= n; d += 2) {
    if (n % d === 0) return false
  }
  return true
}

// Devuelve [{ primo: 2, exponente: 2 }, { primo: 3, exponente: 1 }, ...]
export function factorizar(n) {
  const factores = []
  let resto = Math.abs(n)
  for (let d = 2; d * d <= resto; d++) {
    let exponente = 0
    while (resto % d === 0) {
      resto /= d
      exponente++
    }
    if (exponente > 0) factores.push({ primo: d, exponente })
  }
  if (resto > 1) factores.push({ primo: resto, exponente: 1 })
  return factores
}

// Escribe los exponentes con superíndices: 84 = 2² · 3 · 7
const SUPERINDICES = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' }

export function textoFactores(n) {
  if (Math.abs(n) < 2) return String(n)
  const partes = factorizar(n).map(({ primo, exponente }) =>
    exponente === 1 ? String(primo) : primo + String(exponente).replace(/\d/g, (d) => SUPERINDICES[d]),
  )
  return `${n} = ${n < 0 ? '−' : ''}${partes.join(' · ')}`
}

// Todos los resultados de la tarjeta "Números enteros"
export function analizarEnteros(a, b) {
  if (!esEnteroValido(a) || !esEnteroValido(b)) {
    return { aviso: 'Escribe dos números enteros en los dos campos.' }
  }
  return {
    mcd: mcd(a, b),
    mcm: mcm(a, b),
    cociente: b === 0 ? null : Math.trunc(a / b),
    resto: b === 0 ? null : a % b,
    aEsPrimo: esPrimo(a),
    bEsPrimo: esPrimo(b),
    factoresA: textoFactores(a),
    factoresB: textoFactores(b),
  }
}
