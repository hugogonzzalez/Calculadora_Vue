// =============================================================
// lib/estadistica.js · Estadística descriptiva
// Funciones puras, sin Vue.
// =============================================================

// "4, 8; 15 16" → [4, 8, 15, 16]. Si algo no es un número, devuelve un aviso.
export function leerLista(texto) {
  const trozos = String(texto)
    .split(/[\s,;]+/)
    .filter((t) => t !== '')
  if (trozos.length === 0) return { aviso: 'Escribe al menos un número.' }

  const numeros = []
  for (const t of trozos) {
    const n = Number(t)
    if (!Number.isFinite(n)) return { aviso: `«${t}» no es un número válido.` }
    numeros.push(n)
  }
  return { numeros }
}

export function suma(lista) {
  return lista.reduce((acc, x) => acc + x, 0)
}

export function media(lista) {
  return suma(lista) / lista.length
}

export function mediana(lista) {
  const ordenada = [...lista].sort((a, b) => a - b)
  const mitad = Math.floor(ordenada.length / 2)
  return ordenada.length % 2 === 0 ? (ordenada[mitad - 1] + ordenada[mitad]) / 2 : ordenada[mitad]
}

// Devuelve un array con la moda o modas. Vacío si todos se repiten igual.
export function moda(lista) {
  const cuenta = new Map()
  for (const x of lista) cuenta.set(x, (cuenta.get(x) ?? 0) + 1)
  const maximo = Math.max(...cuenta.values())
  // Si ningún valor se repite, no hay moda
  if (maximo === 1) return []
  const modas = [...cuenta.entries()].filter(([, veces]) => veces === maximo).map(([valor]) => valor)
  // Si hay varios valores distintos y todos se repiten igual (2, 2, 3, 3), tampoco hay moda
  return cuenta.size > 1 && modas.length === cuenta.size ? [] : modas
}

// Varianza: de la población (divide entre n) o de la muestra (entre n − 1)
export function varianza(lista, muestral = false) {
  const m = media(lista)
  const sumaCuadrados = lista.reduce((acc, x) => acc + (x - m) ** 2, 0)
  return sumaCuadrados / (muestral ? lista.length - 1 : lista.length)
}

export function calcularEstadistica(texto) {
  const { numeros, aviso } = leerLista(texto)
  if (aviso) return { aviso }

  const n = numeros.length
  const minimo = Math.min(...numeros)
  const maximo = Math.max(...numeros)
  const varPob = varianza(numeros)
  const varMuestra = n > 1 ? varianza(numeros, true) : null

  return {
    n,
    suma: suma(numeros),
    media: media(numeros),
    mediana: mediana(numeros),
    moda: moda(numeros),
    minimo,
    maximo,
    rango: maximo - minimo,
    varPob,
    desvPob: Math.sqrt(varPob),
    varMuestra,
    desvMuestra: varMuestra === null ? null : Math.sqrt(varMuestra),
  }
}
