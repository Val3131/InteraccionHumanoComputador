
import { obtenerFacturas } from '../facturacion/FacturaStore.js'

import {
  obtenerFechaLocal,
  obtenerVentasPorFecha,
  obtenerVentasPorMes,
  calcularResumenVentas,
  obtenerProductosMasVendidos
} from '../ventas/VentasStore.js'

import {
  obtenerProductosStockBajo
} from '../productos/ProductoStore.js'

function redondear(monto) {
  return Math.round(monto * 100) / 100
}

export function obtenerFechaActual() {
  return obtenerFechaLocal(new Date())
}

export function obtenerMesActual() {
  return obtenerFechaActual().slice(0, 7)
}

function calcularMetodosPago(facturas) {
  const metodos = ['Tarjeta', 'SINPE', 'Transferencia']

  return metodos.map(metodo => {
    const registros = facturas.filter(
      factura => factura.metodoPago === metodo
    )

    const ingresos = registros.reduce(
      (total, factura) => total + Number(factura.total),
      0
    )

    return {
      metodo,
      cantidad: registros.length,
      ingresos: redondear(ingresos),
      porcentaje: facturas.length
        ? redondear(
            registros.length / facturas.length * 100
          )
        : 0
    }
  })
}

function calcularTicketPromedio(resumen) {
  if (!resumen.cantidadVentas) {
    return 0
  }

  return redondear(
    resumen.totalFacturado / resumen.cantidadVentas
  )
}

export function obtenerReporteDiario(
  fecha = obtenerFechaActual()
) {
  const ventas = obtenerVentasPorFecha(fecha)

  const facturas = obtenerFacturas().filter(
    factura => obtenerFechaLocal(factura.fecha) === fecha
  )

  const resumen = calcularResumenVentas(ventas)

  return {
    tipo: 'Diario',
    fecha,
    ...resumen,
    ticketPromedio: calcularTicketPromedio(resumen),
    productosMasVendidos: obtenerProductosMasVendidos(ventas),
    metodosPago: calcularMetodosPago(facturas),
    ventas,
    facturas
  }
}

export function obtenerReporteMensual(
  periodo = obtenerMesActual()
) {
  const [anio, mes] = periodo.split('-')

  const ventas = obtenerVentasPorMes(anio, mes)

  const facturas = obtenerFacturas().filter(
    factura =>
      obtenerFechaLocal(factura.fecha).slice(0, 7) === periodo
  )

  const resumen = calcularResumenVentas(ventas)

  const cantidadDias = new Date(
    Number(anio),
    Number(mes),
    0
  ).getDate()

  const ventasPorDia = Array.from(
    { length: cantidadDias },
    (_, indice) => {
      const dia = indice + 1

      const fecha = `${periodo}-${String(dia).padStart(2, '0')}`

      const facturasDia = facturas.filter(
        factura =>
          obtenerFechaLocal(factura.fecha) === fecha
      )

      const ingresos = facturasDia.reduce(
        (total, factura) => total + Number(factura.total),
        0
      )

      const unidades = facturasDia.reduce(
        (total, factura) =>
          total + factura.productos.reduce(
            (cantidad, producto) =>
              cantidad + Number(producto.cantidad),
            0
          ),
        0
      )

      return {
        dia,
        fecha,
        cantidadVentas: facturasDia.length,
        productosVendidos: unidades,
        ingresos: redondear(ingresos)
      }
    }
  )

  return {
    tipo: 'Mensual',
    periodo,
    ...resumen,
    ticketPromedio: calcularTicketPromedio(resumen),
    productosMasVendidos: obtenerProductosMasVendidos(ventas),
    metodosPago: calcularMetodosPago(facturas),
    ventasPorDia,
    ventas,
    facturas
  }
}

export function obtenerAlertasStock() {
  return obtenerProductosStockBajo()
    .map(producto => ({
      productoId: producto.id,
      nombre: producto.nombre,
      categoria: producto.categoria,
      stock: Number(producto.stock),
      precio: Number(producto.precio),
      estado: Number(producto.stock) === 0
        ? 'Agotado'
        : 'Stock bajo'
    }))
    .sort((a, b) => a.stock - b.stock)
}

export function obtenerResumenInventario() {
  const alertas = obtenerAlertasStock()

  const agotados = alertas.filter(
    producto => producto.stock === 0
  )

  const stockBajo = alertas.filter(
    producto => producto.stock > 0
  )

  return {
    totalAlertas: alertas.length,
    productosAgotados: agotados.length,
    productosStockBajo: stockBajo.length,
    alertas
  }
}
