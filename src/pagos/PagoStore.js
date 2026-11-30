
import {
  obtenerResumenCarrito,
  vaciarCarrito
} from '../carrito/CarritoStore.js'

import {
  descontarStock,
  obtenerProductos,
  actualizarStock
} from '../productos/ProductoStore.js'

const CLAVE = 'bb_pagos_persona3'

export const METODOS = ['Tarjeta', 'SINPE', 'Transferencia']

export const ESTADOS = ['Exitoso', 'Fallido', 'Pendiente']

export function obtenerPagos() {
  return JSON.parse(localStorage.getItem(CLAVE) || '[]')
}

export function calcularTotales(subtotal) {
  const impuesto = Math.round(subtotal * 13) / 100

  return {
    subtotal,
    impuesto,
    total: Math.round((subtotal + impuesto) * 100) / 100
  }
}

export function procesarPago(usuario, metodo, estado) {
  if (
    usuario?.rol !== 'cliente' ||
    !METODOS.includes(metodo) ||
    !ESTADOS.includes(estado)
  ) {
    return {
      ok: false,
      mensaje: 'Pago no válido.'
    }
  }

  const resumen = obtenerResumenCarrito(usuario.id)

  if (!resumen.puedePagar) {
    return {
      ok: false,
      mensaje: 'Revisá el carrito y el stock disponible.'
    }
  }

  const pago = {
    id: crypto.randomUUID(),
    usuarioId: usuario.id,
    metodo,
    estado,
    fecha: new Date().toISOString(),
    ...calcularTotales(resumen.subtotal),
    carritoCreadoEn: resumen.creadoEn,
    cliente: usuario.nombre,
    correo: usuario.correo,
    direccion: usuario.direccion,
    lineas: resumen.lineas.map(linea => ({
      productoId: linea.productoId,
      nombre: linea.producto.nombre,
      cantidad: linea.cantidad,
      precio: linea.producto.precio,
      subtotal: linea.subtotal
    }))
  }

  const anteriores = obtenerPagos()

  const stock = obtenerProductos().map(producto => ({
    id: producto.id,
    stock: producto.stock
  }))

  if (estado === 'Exitoso') {
    const resultado = descontarStock(pago.lineas)

    if (!resultado.ok) {
      return {
        ok: false,
        mensaje: 'No se pudo actualizar el inventario.'
      }
    }
  }

  try {
    localStorage.setItem(
      CLAVE,
      JSON.stringify([...anteriores, pago])
    )
  } catch {
    if (estado === 'Exitoso') {
      stock
        .filter(producto =>
          pago.lineas.some(
            linea => linea.productoId === producto.id
          )
        )
        .forEach(producto =>
          actualizarStock(producto.id, producto.stock)
        )
    }

    return {
      ok: false,
      mensaje: 'No se pudo guardar el pago.'
    }
  }

  if (
    estado === 'Exitoso' &&
    !vaciarCarrito(usuario.id).ok
  ) {
    return {
      ok: true,
      pago,
      mensaje: 'Compra registrada, pero no se pudo vaciar el carrito. No repitás el pago.'
    }
  }

  return {
    ok: true,
    pago
  }
}
