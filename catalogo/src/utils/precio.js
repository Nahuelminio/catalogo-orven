/**
 * Formatea un precio según el modo de venta.
 * - minorista: pesos argentinos  → $ 85.000
 * - mayorista: pesos argentinos  → $ 48.000
 */
export function formatPrecio(precio, modo) {
  if (!precio || precio <= 0) return null;
  return `$ ${precio.toLocaleString("es-AR")}`;
}

/** true si el producto tiene un precio cargado (> 0) en el modo actual */
export function tienePrecio(precio) {
  return !!precio && Number(precio) > 0;
}

/** Texto que se muestra cuando un producto no tiene precio cargado */
export const CONSULTAR_PRECIO = "Consultar precio";
