
import { obtenerFacturas } from '../facturacion/FacturaStore.js'

export function obtenerVentas() {
  const facturas = obtenerFacturas()

  return facturas.flatMap(factura =>
    factura.productos.map((producto, indice) => ({
      id: `${factura.id}-${indice}`,
      facturaId: factura.id,
      numeroFactura: factura.numero,
      pagoId: factura.pagoId,
      usuarioId: factura.usuarioId,
      cliente: factura.cliente,
      productoId: producto.productoId,
      producto: producto.nombre,
      cantidad: producto.cantidad,
      precioUnitario: producto.precioUnitario,
      subtotal: producto.subtotal,
      metodoPago: factura.metodoPago,
      fecha: factura.fecha
    }))
  ).sort(
    (a, b) => new Date(b.fecha) - new Date(a.fecha)
  )
}

export function obtenerVentaPorId(id) {
  return obtenerVentas().find(
    venta => venta.id === id
  ) || null
}

export function obtenerVentasPorProducto(productoId) {
  return obtenerVentas().filter(
    venta => venta.productoId === productoId
  )
}

export function obtenerVentasPorUsuario(usuarioId) {
  return obtenerVentas().filter(
    venta => venta.usuarioId === usuarioId
  )
}

export function obtenerFechaLocal(fecha = new Date()) {
  const partes = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Costa_Rica',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(new Date(fecha))

  const anio = partes.find(
    parte => parte.type === 'year'
  ).value

  const mes = partes.find(
    parte => parte.type === 'month'
  ).value

  const dia = partes.find(
    parte => parte.type === 'day'
  ).value

  return `${anio}-${mes}-${dia}`
}

export function obtenerVentasPorFecha(fecha) {
  return obtenerVentas().filter(
    venta => obtenerFechaLocal(venta.fecha) === fecha
  )
}

export function obtenerVentasPorMes(anio, mes) {
  const periodo = `${anio}-${String(mes).padStart(2, '0')}`

  return obtenerVentas().filter(
    venta => obtenerFechaLocal(venta.fecha).startsWith(periodo)
  )
}

export function filtrarVentas({
  busqueda = '',
  fechaInicio = '',
  fechaFin = '',
  metodoPago = ''
} = {}) {
  const texto = busqueda.trim().toLowerCase()

  return obtenerVentas().filter(venta => {
    const fecha = obtenerFechaLocal(venta.fecha)

    const coincideBusqueda = [
      venta.producto,
      venta.cliente,
      venta.numeroFactura
    ].some(valor =>
      String(valor || '').toLowerCase().includes(texto)
    )

    const coincideInicio =
      !fechaInicio || fecha >= fechaInicio

    const coincideFin =
      !fechaFin || fecha <= fechaFin

    const coincideMetodo =
      !metodoPago || venta.metodoPago === metodoPago

    return (
      coincideBusqueda &&
      coincideInicio &&
      coincideFin &&
      coincideMetodo
    )
  })
}

export function calcularResumenVentas(ventas = obtenerVentas()) {
  const productosVendidos = ventas.reduce(
    (total, venta) => total + Number(venta.cantidad),
    0
  )

  const subtotal = ventas.reduce(
    (total, venta) => total + Number(venta.subtotal),
    0
  )

  const facturasIds = new Set(
    ventas.map(venta => venta.facturaId)
  )

  const facturas = obtenerFacturas().filter(
    factura => facturasIds.has(factura.id)
  )

  const impuestos = facturas.reduce(
    (total, factura) => total + Number(factura.impuesto),
    0
  )

  const totalFacturado = facturas.reduce(
    (total, factura) => total + Number(factura.total),
    0
  )

  return {
    cantidadVentas: facturasIds.size,
    productosVendidos,
    subtotal: Math.round(subtotal * 100) / 100,
    impuestos: Math.round(impuestos * 100) / 100,
    totalFacturado: Math.round(totalFacturado * 100) / 100
  }
}

export function obtenerProductosMasVendidos(
  ventas = obtenerVentas()
) {
  const productos = new Map()

  ventas.forEach(venta => {
    const existente = productos.get(venta.productoId) || {
      productoId: venta.productoId,
      nombre: venta.producto,
      cantidad: 0,
      ingresos: 0
    }

    existente.cantidad += Number(venta.cantidad)
    existente.ingresos += Number(venta.subtotal)

    productos.set(venta.productoId, existente)
  })

  return Array.from(productos.values())
    .map(producto => ({
      ...producto,
      ingresos: Math.round(producto.ingresos * 100) / 100
    }))
    .sort((a, b) => b.cantidad - a.cantidad)
}
