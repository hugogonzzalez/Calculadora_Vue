// =============================================================
// lib/unidades.js · Conversor de unidades
// Funciones puras, sin Vue.
// Cada unidad guarda cuánto vale en la unidad base de su categoría.
// =============================================================

export const CATEGORIAS = {
  longitud: {
    nombre: 'Longitud',
    unidades: {
      mm: { nombre: 'milímetro', factor: 0.001 },
      cm: { nombre: 'centímetro', factor: 0.01 },
      m: { nombre: 'metro', factor: 1 },
      km: { nombre: 'kilómetro', factor: 1000 },
      in: { nombre: 'pulgada', factor: 0.0254 },
      ft: { nombre: 'pie', factor: 0.3048 },
      yd: { nombre: 'yarda', factor: 0.9144 },
      mi: { nombre: 'milla', factor: 1609.344 },
    },
  },
  masa: {
    nombre: 'Masa',
    unidades: {
      mg: { nombre: 'miligramo', factor: 0.000001 },
      g: { nombre: 'gramo', factor: 0.001 },
      kg: { nombre: 'kilogramo', factor: 1 },
      t: { nombre: 'tonelada', factor: 1000 },
      oz: { nombre: 'onza', factor: 0.028349523125 },
      lb: { nombre: 'libra', factor: 0.45359237 },
    },
  },
  temperatura: {
    nombre: 'Temperatura',
    // La temperatura no se convierte multiplicando: cada unidad sabe pasar a °C y volver
    unidades: {
      C: { nombre: 'grado Celsius', aBase: (x) => x, desdeBase: (x) => x },
      F: { nombre: 'grado Fahrenheit', aBase: (x) => ((x - 32) * 5) / 9, desdeBase: (x) => (x * 9) / 5 + 32 },
      K: { nombre: 'kelvin', aBase: (x) => x - 273.15, desdeBase: (x) => x + 273.15 },
    },
  },
  tiempo: {
    nombre: 'Tiempo',
    unidades: {
      ms: { nombre: 'milisegundo', factor: 0.001 },
      s: { nombre: 'segundo', factor: 1 },
      min: { nombre: 'minuto', factor: 60 },
      h: { nombre: 'hora', factor: 3600 },
      d: { nombre: 'día', factor: 86400 },
      sem: { nombre: 'semana', factor: 604800 },
      año: { nombre: 'año (365 días)', factor: 31536000 },
    },
  },
  datos: {
    nombre: 'Datos',
    unidades: {
      bit: { nombre: 'bit', factor: 0.125 },
      B: { nombre: 'byte', factor: 1 },
      KB: { nombre: 'kilobyte (1000 B)', factor: 1e3 },
      MB: { nombre: 'megabyte', factor: 1e6 },
      GB: { nombre: 'gigabyte', factor: 1e9 },
      TB: { nombre: 'terabyte', factor: 1e12 },
      KiB: { nombre: 'kibibyte (1024 B)', factor: 1024 },
      MiB: { nombre: 'mebibyte', factor: 1024 ** 2 },
      GiB: { nombre: 'gibibyte', factor: 1024 ** 3 },
      TiB: { nombre: 'tebibyte', factor: 1024 ** 4 },
    },
  },
  velocidad: {
    nombre: 'Velocidad',
    unidades: {
      'm/s': { nombre: 'metro por segundo', factor: 1 },
      'km/h': { nombre: 'kilómetro por hora', factor: 1000 / 3600 },
      mph: { nombre: 'milla por hora', factor: 1609.344 / 3600 },
      'ft/s': { nombre: 'pie por segundo', factor: 0.3048 },
      kn: { nombre: 'nudo', factor: 1852 / 3600 },
    },
  },
}

function aBase(valor, unidad) {
  return unidad.aBase ? unidad.aBase(valor) : valor * unidad.factor
}

function desdeBase(valor, unidad) {
  return unidad.desdeBase ? unidad.desdeBase(valor) : valor / unidad.factor
}

// Convierte un valor de una unidad a otra de la misma categoría
export function convertir(valor, categoria, de, a) {
  const unidades = CATEGORIAS[categoria]?.unidades
  if (!unidades || !unidades[de] || !unidades[a]) return { aviso: 'Unidad no válida.' }
  if (typeof valor !== 'number' || !Number.isFinite(valor)) return { aviso: 'Escribe un número para convertir.' }
  if (categoria === 'temperatura' && aBase(valor, unidades[de]) < -273.15) {
    return { aviso: 'Por debajo del cero absoluto (−273,15 °C).' }
  }
  const resultado = desdeBase(aBase(valor, unidades[de]), unidades[a])
  // Y además el valor en TODAS las unidades de la categoría
  const todas = Object.entries(unidades).map(([simbolo, u]) => ({
    simbolo,
    nombre: u.nombre,
    valor: desdeBase(aBase(valor, unidades[de]), u),
  }))
  return { resultado, todas }
}
