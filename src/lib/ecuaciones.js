// =============================================================
// lib/ecuaciones.js · Ecuación de 2º grado y sistema 2×2
// Funciones puras, sin Vue.
// =============================================================

function sonNumeros(...valores) {
  return valores.every((v) => typeof v === 'number' && Number.isFinite(v))
}

// ax² + bx + c = 0
export function resolverSegundoGrado(a, b, c) {
  if (!sonNumeros(a, b, c)) return { aviso: 'Rellena a, b y c con números.' }

  // Si a = 0 no es de 2º grado: bx + c = 0
  if (a === 0) {
    if (b === 0) {
      return { tipo: c === 0 ? 'infinitas' : 'sin-solucion' }
    }
    return { tipo: 'lineal', x: -c / b }
  }

  const discriminante = b * b - 4 * a * c
  const vertice = { x: -b / (2 * a), y: c - (b * b) / (4 * a) }

  if (discriminante > 0) {
    const raiz = Math.sqrt(discriminante)
    return {
      tipo: 'reales',
      discriminante,
      x1: (-b + raiz) / (2 * a),
      x2: (-b - raiz) / (2 * a),
      vertice,
    }
  }
  if (discriminante === 0) {
    return { tipo: 'doble', discriminante, x: -b / (2 * a), vertice }
  }
  // Discriminante negativo: raíces complejas  re ± im·i
  return {
    tipo: 'complejas',
    discriminante,
    re: -b / (2 * a),
    im: Math.sqrt(-discriminante) / Math.abs(2 * a),
    vertice,
  }
}

// a1·x + b1·y = c1
// a2·x + b2·y = c2     (regla de Cramer)
export function resolverSistema(a1, b1, c1, a2, b2, c2) {
  if (!sonNumeros(a1, b1, c1, a2, b2, c2)) return { aviso: 'Rellena los seis coeficientes con números.' }

  const det = a1 * b2 - a2 * b1
  const detX = c1 * b2 - c2 * b1
  const detY = a1 * c2 - a2 * c1

  if (det !== 0) {
    return { tipo: 'determinado', det, x: detX / det, y: detY / det }
  }
  // det = 0: o hay infinitas soluciones o ninguna
  if (detX === 0 && detY === 0) {
    // 0x + 0y = c con c ≠ 0 no tiene solución
    const filaImposible = (a1 === 0 && b1 === 0 && c1 !== 0) || (a2 === 0 && b2 === 0 && c2 !== 0)
    return { tipo: filaImposible ? 'incompatible' : 'indeterminado', det }
  }
  return { tipo: 'incompatible', det }
}
