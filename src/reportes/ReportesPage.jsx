
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'

import {
  obtenerFechaActual,
  obtenerMesActual,
  obtenerReporteDiario,
  obtenerReporteMensual,
  obtenerResumenInventario
} from './ReportesStore.js'

import './Reportes.css'

const moneda = monto =>
  Number(monto).toLocaleString('es-CR', {
    style: 'currency',
    currency: 'CRC'
  })

export default function ReportesPage({ onVolver }) {
  const { usuario } = useAuth()

  const [tipo, setTipo] = useState('Diario')
  const [fecha, setFecha] = useState(obtenerFechaActual)
  const [mes, setMes] = useState(obtenerMesActual)

  if (usuario?.rol !== 'administrador') {
    return (
      <section className="p3-reportes">
        <div className="p3-reportes-vacio">
          <h1>Acceso restringido</h1>

          <p>
            No tenés permisos para consultar los reportes.
          </p>

          <button
            type="button"
            className="p3-reportes-btn"
            onClick={onVolver}
          >
            Volver
          </button>
        </div>
      </section>
    )
  }

  const reporte = tipo === 'Diario'
    ? obtenerReporteDiario(fecha)
    : obtenerReporteMensual(mes)

  const inventario = obtenerResumenInventario()

  const indicadores = [
    {
      titulo: 'Ingresos totales',
      valor: moneda(reporte.totalFacturado),
      detalle: 'Incluye IVA del 13%'
    },
    {
      titulo: 'Compras realizadas',
      valor: reporte.cantidadVentas,
      detalle: 'Transacciones exitosas'
    },
    {
      titulo: 'Productos vendidos',
      valor: reporte.productosVendidos,
      detalle: 'Unidades comercializadas'
    },
    {
      titulo: 'Ticket promedio',
      valor: moneda(reporte.ticketPromedio),
      detalle: 'Monto promedio por compra'
    }
  ]

  const maximoIngresos = Math.max(
    1,
    ...(reporte.ventasPorDia || []).map(
      dia => dia.ingresos
    )
  )

  const maximoProductos = Math.max(
    1,
    ...reporte.productosMasVendidos.map(
      producto => producto.cantidad
    )
  )

  const coloresMetodos = {
    Tarjeta: '#8b5e5e',
    SINPE: '#d8a7a7',
    Transferencia: '#b7a19a'
  }

  return (
    <main className="p3-reportes-page">
      <section className="p3-reportes">
        <header className="p3-reportes-header">
          <div>
            <h1>Reportes administrativos</h1>

            <p>
              Consultá el rendimiento de las ventas y
              el estado del inventario de Bellas Boutique.
            </p>
          </div>

          <button
            type="button"
            className="p3-reportes-btn-secundario"
            onClick={onVolver}
          >
            Volver al panel
          </button>
        </header>

        <section className="p3-reportes-filtros">
          <div className="p3-reportes-selector">
            <button
              type="button"
              className={`p3-reportes-tab ${
                tipo === 'Diario' ? 'activo' : ''
              }`}
              aria-pressed={tipo === 'Diario'}
              onClick={() => setTipo('Diario')}
            >
              Reporte diario
            </button>

            <button
              type="button"
              className={`p3-reportes-tab ${
                tipo === 'Mensual' ? 'activo' : ''
              }`}
              aria-pressed={tipo === 'Mensual'}
              onClick={() => setTipo('Mensual')}
            >
              Reporte mensual
            </button>
          </div>

          <div className="p3-reportes-campo">
            {tipo === 'Diario' ? (
              <>
                <label htmlFor="reporte-fecha">
                  Seleccionar fecha
                </label>

                <input
                  id="reporte-fecha"
                  type="date"
                  value={fecha}
                  max={obtenerFechaActual()}
                  onChange={evento => {
                    if (evento.target.value) {
                      setFecha(evento.target.value)
                    }
                  }}
                />
              </>
            ) : (
              <>
                <label htmlFor="reporte-mes">
                  Seleccionar mes
                </label>

                <input
                  id="reporte-mes"
                  type="month"
                  value={mes}
                  max={obtenerMesActual()}
                  onChange={evento => {
                    if (evento.target.value) {
                      setMes(evento.target.value)
                    }
                  }}
                />
              </>
            )}
          </div>
        </section>

        <div className="p3-reportes-indicadores">
          {indicadores.map(indicador => (
            <article
              className="p3-reportes-indicador"
              key={indicador.titulo}
            >
              <span>{indicador.titulo}</span>
              <strong>{indicador.valor}</strong>
              <small>{indicador.detalle}</small>
            </article>
          ))}
        </div>

        <section className="p3-reportes-panel">
          <h2>Resumen financiero</h2>

          <div className="p3-reportes-finanzas">
            <div>
              <span>Subtotal de ventas</span>
              <strong>{moneda(reporte.subtotal)}</strong>
            </div>

            <div>
              <span>Impuestos recaudados</span>
              <strong>{moneda(reporte.impuestos)}</strong>
            </div>

            <div>
              <span>Total facturado</span>
              <strong>
                {moneda(reporte.totalFacturado)}
              </strong>
            </div>
          </div>
        </section>

        {tipo === 'Mensual' && (
          <section className="p3-reportes-panel">
            <h2>Ingresos por día</h2>

            <p className="p3-reportes-descripcion">
              Distribución de los ingresos durante
              el mes seleccionado.
            </p>

            {reporte.cantidadVentas === 0 ? (
              <div className="p3-reportes-vacio">
                No existen ventas durante este mes.
              </div>
            ) : (
              <div className="p3-reportes-grafico-scroll">
                <div className="p3-reportes-grafico">
                  {reporte.ventasPorDia.map(dia => (
                    <div
                      className="p3-reportes-columna"
                      key={dia.fecha}
                    >
                      <div className="p3-reportes-columna-area">
                        <div
                          className="p3-reportes-barra-vertical"
                          style={{
                            height: `${
                              dia.ingresos / maximoIngresos * 100
                            }%`
                          }}
                          title={`Día ${dia.dia}: ${moneda(dia.ingresos)}`}
                          role="img"
                          aria-label={`Día ${dia.dia}: ${moneda(dia.ingresos)}`}
                        />
                      </div>

                      <span>{dia.dia}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <details className="p3-reportes-detalle">
              <summary>Consultar desglose diario</summary>

              <div className="p3-reportes-tabla-contenedor">
                <table className="p3-reportes-tabla">
                  <thead>
                    <tr>
                      <th scope="col">Día</th>
                      <th scope="col">Compras</th>
                      <th scope="col">Unidades</th>
                      <th scope="col">Ingresos</th>
                    </tr>
                  </thead>

                  <tbody>
                    {reporte.ventasPorDia.map(dia => (
                      <tr key={dia.fecha}>
                        <td>{dia.fecha}</td>
                        <td>{dia.cantidadVentas}</td>
                        <td>{dia.productosVendidos}</td>
                        <td>{moneda(dia.ingresos)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          </section>
        )}

        <div className="p3-reportes-graficos-grid">
          <section className="p3-reportes-panel">
            <h2>Productos más vendidos</h2>

            {reporte.productosMasVendidos.length === 0 ? (
              <div className="p3-reportes-vacio">
                No existen productos vendidos
                durante este período.
              </div>
            ) : (
              <div className="p3-reportes-ranking">
                {reporte.productosMasVendidos
                  .slice(0, 5)
                  .map(producto => (
                    <div
                      className="p3-reportes-ranking-item"
                      key={producto.productoId}
                    >
                      <div className="p3-reportes-ranking-info">
                        <strong>{producto.nombre}</strong>

                        <span>
                          {producto.cantidad} unidades
                        </span>
                      </div>

                      <div className="p3-reportes-barra-fondo">
                        <div
                          className="p3-reportes-barra-horizontal"
                          style={{
                            width: `${
                              producto.cantidad /
                              maximoProductos * 100
                            }%`
                          }}
                        />
                      </div>

                      <small>
                        Ingresos sin IVA:{' '}
                        {moneda(producto.ingresos)}
                      </small>
                    </div>
                  ))}
              </div>
            )}
          </section>

          <section className="p3-reportes-panel">
            <h2>Métodos de pago</h2>

            <div className="p3-reportes-metodos">
              {reporte.metodosPago.map(metodo => (
                <div
                  className="p3-reportes-metodo"
                  key={metodo.metodo}
                >
                  <div className="p3-reportes-metodo-info">
                    <strong>{metodo.metodo}</strong>

                    <span>{metodo.porcentaje}%</span>
                  </div>

                  <div className="p3-reportes-barra-fondo">
                    <div
                      className="p3-reportes-barra-horizontal"
                      style={{
                        width: `${metodo.porcentaje}%`,
                        backgroundColor:
                          coloresMetodos[metodo.metodo]
                      }}
                    />
                  </div>

                  <div className="p3-reportes-metodo-detalle">
                    <small>
                      {metodo.cantidad} compras
                    </small>

                    <small>
                      {moneda(metodo.ingresos)}
                    </small>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <section className="p3-reportes-panel">
          <h2>Alertas de inventario</h2>

          <p className="p3-reportes-descripcion">
            Estado actual de los productos que requieren
            reposición de existencias.
          </p>

          <div className="p3-reportes-stock-resumen">
            <article>
              <span>Total de alertas</span>
              <strong>{inventario.totalAlertas}</strong>
            </article>

            <article className="p3-reportes-stock-agotado">
              <span>Productos agotados</span>
              <strong>
                {inventario.productosAgotados}
              </strong>
            </article>

            <article className="p3-reportes-stock-bajo">
              <span>Productos con stock bajo</span>
              <strong>
                {inventario.productosStockBajo}
              </strong>
            </article>
          </div>

          {inventario.alertas.length === 0 ? (
            <div className="p3-reportes-vacio">
              No existen alertas de inventario.
            </div>
          ) : (
            <div className="p3-reportes-tabla-contenedor">
              <table className="p3-reportes-tabla">
                <thead>
                  <tr>
                    <th scope="col">Producto</th>
                    <th scope="col">Categoría</th>
                    <th scope="col">Precio</th>
                    <th scope="col">Stock disponible</th>
                    <th scope="col">Estado</th>
                  </tr>
                </thead>

                <tbody>
                  {inventario.alertas.map(producto => (
                    <tr key={producto.productoId}>
                      <td>{producto.nombre}</td>

                      <td>{producto.categoria}</td>

                      <td>{moneda(producto.precio)}</td>

                      <td>{producto.stock}</td>

                      <td>
                        <span
                          className={`p3-reportes-estado ${
                            producto.stock === 0
                              ? 'agotado'
                              : 'bajo'
                          }`}
                        >
                          {producto.estado}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="p3-reportes-panel">
          <h2>Compras del período</h2>

          {reporte.facturas.length === 0 ? (
            <div className="p3-reportes-vacio">
              No existen compras registradas
              durante el período seleccionado.
            </div>
          ) : (
            <div className="p3-reportes-tabla-contenedor">
              <table className="p3-reportes-tabla">
                <thead>
                  <tr>
                    <th scope="col">Factura</th>
                    <th scope="col">Fecha</th>
                    <th scope="col">Cliente</th>
                    <th scope="col">Método de pago</th>
                    <th scope="col">Total</th>
                  </tr>
                </thead>

                <tbody>
                  {reporte.facturas.map(factura => (
                    <tr key={factura.id}>
                      <td>{factura.numero}</td>

                      <td>
                        {new Date(factura.fecha)
                          .toLocaleDateString('es-CR', {
                            timeZone: 'America/Costa_Rica'
                          })}
                      </td>

                      <td>{factura.cliente}</td>

                      <td>{factura.metodoPago}</td>

                      <td>{moneda(factura.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </section>
    </main>
  )
}
