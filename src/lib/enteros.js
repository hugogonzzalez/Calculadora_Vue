// =============================================================
// lib/enteros.js · Números enteros
// Funciones puras, sin Vue. (En el paso 6 se amplía.)
// =============================================================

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
