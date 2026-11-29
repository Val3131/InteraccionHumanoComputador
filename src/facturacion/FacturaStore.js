
import { obtenerPagos } from '../pagos/PagoStore.js'

const CLAVE = 'bb_facturas_persona3'

function leerFacturas() {
  return JSON.parse(localStorage.getItem(CLAVE) || '[]')
}

function guardarFacturas(facturas) {
  localStorage.setItem(CLAVE, JSON.stringify(facturas))
}

function generarNumeroFactura() {
  const facturas = leerFacturas()
  const consecutivo = facturas.length + 1

  return `FAC-${String(consecutivo).padStart(6, '0')}`
}

export function generarFactura(pago) {
  if (!pago || pago.estado !== 'Exitoso') {
    return null
  }

  const facturas = leerFacturas()

  const existente = facturas.find(
    factura => factura.pagoId === pago.id
  )

  if (existente) {
    return existente
  }

  const factura = {
    id: crypto.randomUUID(),
    numero: generarNumeroFactura(),
    pagoId: pago.id,
    usuarioId: pago.usuarioId,
    carritoCreadoEn: pago.carritoCreadoEn,
    cliente: pago.cliente,
    correo: pago.correo,
    direccion: pago.direccion,
    fecha: pago.fecha,
    metodoPago: pago.metodo,
    estadoPago: pago.estado,
    subtotal: pago.subtotal,
    impuesto: pago.impuesto,
    total: pago.total,
    productos: pago.lineas.map(linea => ({
      productoId: linea.productoId,
      nombre: linea.nombre,
      cantidad: linea.cantidad,
      precioUnitario: linea.precio,
      subtotal: linea.subtotal
    })),
    correoConfirmacion: {
      destinatario: pago.correo,
      asunto: 'Confirmación de compra - Bellas Boutique',
      estado: 'Pendiente'
    }
  }

  guardarFacturas([...facturas, factura])

  return factura
}

export function sincronizarFacturas() {
  const pagos = obtenerPagos().filter(
    pago => pago.estado === 'Exitoso'
  )

  pagos.forEach(pago => generarFactura(pago))

  return leerFacturas()
}

export function obtenerFacturas() {
  return sincronizarFacturas().sort(
    (a, b) => new Date(b.fecha) - new Date(a.fecha)
  )
}

export function obtenerFacturasUsuario(usuarioId) {
  return obtenerFacturas().filter(
    factura => factura.usuarioId === usuarioId
  )
}

export function obtenerFacturaPorId(id) {
  return obtenerFacturas().find(
    factura => factura.id === id
  ) || null
}

export function obtenerFacturaPorPago(pagoId) {
  return obtenerFacturas().find(
    factura => factura.pagoId === pagoId
  ) || null
}

export function simularCorreoConfirmacion(facturaId) {
  const facturas = leerFacturas()

  const factura = facturas.find(
    item => item.id === facturaId
  )

  if (!factura) {
    return {
      ok: false,
      mensaje: 'No se encontró la factura.'
    }
  }

  if (!factura.correo) {
    return {
      ok: false,
      mensaje: 'El cliente no tiene un correo registrado.'
    }
  }

  if (factura.correoConfirmacion.estado === 'Simulado') {
    return {
      ok: true,
      mensaje: 'La confirmación ya fue simulada.',
      factura
    }
  }

  factura.correoConfirmacion = {
    ...factura.correoConfirmacion,
    estado: 'Simulado',
    fechaEnvio: new Date().toISOString(),
    mensaje: `Gracias por tu compra en Bellas Boutique.
Factura: ${factura.numero}
Cliente: ${factura.cliente}
Total: ₡${factura.total.toLocaleString('es-CR')}
Dirección de entrega: ${factura.direccion || 'No registrada'}`
  }

  guardarFacturas(facturas)

  return {
    ok: true,
    mensaje: 'Correo de confirmación simulado correctamente.',
    factura
  }
}
