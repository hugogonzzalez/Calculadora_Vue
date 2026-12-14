// =============================================================
// lib/programador.js · Enteros de tamaño fijo con BigInt
// Funciones puras, sin Vue. Todos los valores son BigInt SIN signo
// (de 0 a 2ⁿ − 1). El signo solo aparece al mostrar en DEC.
// =============================================================

export const TAMANOS = [
  { nombre: 'BYTE', bits: 8 },
  { nombre: 'WORD', bits: 16 },
  { nombre: 'DWORD', bits: 32 },
  { nombre: 'QWORD', bits: 64 },
]

export const BASES = [
  { nombre: 'HEX', base: 16 },
  { nombre: 'DEC', base: 10 },
  { nombre: 'OCT', base: 8 },
  { nombre: 'BIN', base: 2 },
]

// 8 bits → 0b11111111 (255n)
export function mascara(bits) {
  return (1n << BigInt(bits)) - 1n
}

// Se aplica después de CADA operación: se queda solo con los n bits de abajo.
// Con BigInt, (-1n) & 255n = 255n: así un negativo pasa a complemento a 2.
export function ajustar(valor, bits) {
  return valor & mascara(bits)
}

// Complemento a 2: si el bit más alto está a 1, el número es negativo → se resta 2ⁿ
export function conSigno(valor, bits) {
  const n = BigInt(bits)
  const bitAlto = (valor >> (n - 1n)) & 1n
  return bitAlto === 1n ? valor - (1n << n) : valor
}

// Texto que se ve en cada base
export function enBase(valor, base, bits) {
  if (base === 10) return conSigno(valor, bits).toString(10)
  let texto = valor.toString(base).toUpperCase()
  if (base === 2) {
    // Rellena con ceros hasta múltiplo de 4 y separa en grupos: 1111 1111
    const largo = Math.ceil(texto.length / 4) * 4
    texto = texto.padStart(largo, '0').replace(/(.{4})(?=.)/g, '$1 ')
  }
  return texto
}

// ¿Existe ese dígito en la base? (A en DEC no, 9 en OCT no...)
export function digitoValido(digito, base) {
  const valor = parseInt(digito, 16)
  return !Number.isNaN(valor) && valor < base
}

// Escribir un dígito a la derecha: valor·base + dígito
export function anadirDigito(valor, digito, base, bits) {
  if (!digitoValido(digito, base)) return valor
  return ajustar(valor * BigInt(base) + BigInt(parseInt(digito, 16)), bits)
}

// Borrar el último dígito: división entera entre la base
export function quitarDigito(valor, base, bits) {
  if (base === 10) {
    // En DEC se borra sobre el número con signo (−125 → −12)
    return ajustar(conSigno(valor, bits) / 10n, bits)
  }
  return valor / BigInt(base)
}

// Operaciones de dos operandos. a y b llegan SIN signo.
export function operar(a, b, operacion, bits) {
  const sa = conSigno(a, bits)
  const sb = conSigno(b, bits)
  const nBits = BigInt(bits)
  let r

  switch (operacion) {
    // Aritmética: con signo
    case '+':
      r = sa + sb
      break
    case '-':
      r = sa - sb
      break
    case '*':
      r = sa * sb
      break
    case '/':
      if (sb === 0n) throw new Error('División entre cero')
      r = sa / sb // BigInt trunca hacia 0
      break
    case 'mod':
      if (sb === 0n) throw new Error('División entre cero')
      r = sa % sb
      break
    // Lógica bit a bit: sin signo
    case 'AND':
      r = a & b
      break
    case 'OR':
      r = a | b
      break
    case 'XOR':
      r = a ^ b
      break
    case 'NAND':
      r = ~(a & b)
      break
    case 'NOR':
      r = ~(a | b)
      break
    // Desplazamientos: b es el número de posiciones
    case '<<':
      r = b >= nBits ? 0n : a << b
      break
    case '>>':
      // Desplazamiento aritmético: conserva el signo
      r = b >= nBits ? (sa < 0n ? -1n : 0n) : sa >> b
      break
    default:
      throw new Error(`Operación desconocida: ${operacion}`)
  }
  return ajustar(r, bits)
}

// Operaciones de un operando
export function operarUnario(valor, operacion, bits) {
  const n = BigInt(bits)
  switch (operacion) {
    case 'NOT':
      return ajustar(~valor, bits)
    case 'NEG':
      return ajustar(-valor, bits)
    case 'ROL':
      // El bit que sale por la izquierda entra por la derecha
      return ajustar((valor << 1n) | (valor >> (n - 1n)), bits)
    case 'ROR':
      // El bit que sale por la derecha entra por la izquierda
      return ajustar((valor >> 1n) | ((valor & 1n) << (n - 1n)), bits)
    default:
      throw new Error(`Operación desconocida: ${operacion}`)
  }
}

// Panel de bits: invierte el bit de la posición indicada con XOR
export function invertirBit(valor, posicion) {
  return valor ^ (1n << BigInt(posicion))
}

// ¿Está a 1 el bit de esa posición?
export function leerBit(valor, posicion) {
  return ((valor >> BigInt(posicion)) & 1n) === 1n
}

// Al cambiar de tamaño de palabra, se recorta el valor
export function cambiarTamano(valor, bitsNuevos) {
  return ajustar(valor, bitsNuevos)
}

// Pasa un Number normal (de la memoria o del historial) a BigInt de n bits
export function desdeNumero(numero, bits) {
  if (!Number.isFinite(numero)) return 0n
  return ajustar(BigInt(Math.trunc(numero)), bits)
}
