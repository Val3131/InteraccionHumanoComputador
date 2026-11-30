
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'

import {
  filtrarVentas,
  calcularResumenVentas
} from './VentasStore.js'

import './Ventas.css'

const moneda = monto =>
  Number(monto).toLocaleString('es-CR', {
    style: 'currency',
    currency: 'CRC'
  })

const filtrosIniciales = {
  busqueda: '',
  fechaInicio: '',
  fechaFin: '',
  metodoPago: ''
}

export default function VentasPage({ onVolver }) {
  const { usuario } = useAuth()

  const [filtros, setFiltros] = useState({
    ...filtrosIniciales
  })

  function actualizarFiltro(campo, valor) {
    setFiltros(anteriores => ({
      ...anteriores,
      [campo]: valor
    }))
  }

  function limpiarFiltros() {
    setFiltros({ ...filtrosIniciales })
  }

  if (usuario?.rol !== 'administrador') {
    return (
      <section className="p3-ventas">
        <div className="p3-ventas-vacio">
          <h1>Acceso restringido</h1>

          <p>
            No tenés permisos para consultar el historial de ventas.
          </p>

          <button
            type="button"
            className="p3-ventas-btn"
            onClick={onVolver}
          >
            Volver
          </button>
        </div>
      </section>
    )
  }

  const fechasInvalidas =
    filtros.fechaInicio &&
    filtros.fechaFin &&
    filtros.fechaInicio > filtros.fechaFin

  const ventas = fechasInvalidas
    ? []
    : filtrarVentas(filtros)

  const resumen = calcularResumenVentas(ventas)

  return (
    <main className="p3-ventas-page">
      <section className="p3-ventas">
        <header className="p3-ventas-header">
          <div>
            <h1>Historial de ventas</h1>

            <p>
              Consultá y administrá el registro de las ventas
              realizadas en Bellas Boutique.
            </p>
          </div>

          <button
            type="button"
            className="p3-ventas-btn-secundario"
            onClick={onVolver}
          >
            Volver al panel
          </button>
        </header>

        <div className="p3-ventas-indicadores">
          <article className="p3-ventas-indicador">
            <span>Compras asociadas</span>
            <strong>{resumen.cantidadVentas}</strong>
            <small>Facturas registradas</small>
          </article>

          <article className="p3-ventas-indicador">
            <span>Productos vendidos</span>
            <strong>{resumen.productosVendidos}</strong>
            <small>Unidades comercializadas</small>
          </article>

          <article className="p3-ventas-indicador">
            <span>Subtotal de productos</span>
            <strong>{moneda(resumen.subtotal)}</strong>
            <small>Productos según los filtros</small>
          </article>

          <article className="p3-ventas-indicador">
            <span>Total facturado</span>
            <strong>{moneda(resumen.totalFacturado)}</strong>
            <small>Facturas completas con IVA</small>
          </article>
        </div>

        <section className="p3-ventas-filtros">
          <h2>Filtrar ventas</h2>

          <div className="p3-ventas-filtros-grid">
            <div className="p3-ventas-campo">
              <label htmlFor="ventas-busqueda">
                Buscar
              </label>

              <input
                id="ventas-busqueda"
                type="search"
                placeholder="Producto, cliente o factura"
                value={filtros.busqueda}
                onChange={evento =>
                  actualizarFiltro(
                    'busqueda',
                    evento.target.value
                  )
                }
              />
            </div>

            <div className="p3-ventas-campo">
              <label htmlFor="ventas-inicio">
                Fecha inicial
              </label>

              <input
                id="ventas-inicio"
                type="date"
                value={filtros.fechaInicio}
                onChange={evento =>
                  actualizarFiltro(
                    'fechaInicio',
                    evento.target.value
                  )
                }
              />
            </div>

            <div className="p3-ventas-campo">
              <label htmlFor="ventas-fin">
                Fecha final
              </label>

              <input
                id="ventas-fin"
                type="date"
                value={filtros.fechaFin}
                onChange={evento =>
                  actualizarFiltro(
                    'fechaFin',
                    evento.target.value
                  )
                }
              />
            </div>

            <div className="p3-ventas-campo">
              <label htmlFor="ventas-metodo">
                Método de pago
              </label>

              <select
                id="ventas-metodo"
                value={filtros.metodoPago}
                onChange={evento =>
                  actualizarFiltro(
                    'metodoPago',
                    evento.target.value
                  )
                }
              >
                <option value="">Todos los métodos</option>
                <option value="Tarjeta">Tarjeta</option>
                <option value="SINPE">SINPE</option>
                <option value="Transferencia">
                  Transferencia
                </option>
              </select>
            </div>
          </div>

          {fechasInvalidas && (
            <p className="p3-ventas-error" role="alert">
              La fecha inicial no puede ser posterior
              a la fecha final.
            </p>
          )}

          <div className="p3-ventas-filtros-acciones">
            <button
              type="button"
              className="p3-ventas-btn-secundario"
              onClick={limpiarFiltros}
            >
              Limpiar filtros
            </button>
          </div>
        </section>

        <section className="p3-ventas-registros">
          <div className="p3-ventas-registros-header">
            <h2>Registro de ventas</h2>

            <span role="status">
              {ventas.length}{' '}
              {ventas.length === 1
                ? 'registro encontrado'
                : 'registros encontrados'}
            </span>
          </div>

          {ventas.length === 0 ? (
            <div className="p3-ventas-vacio">
              <h3>No se encontraron ventas</h3>

              <p>
                {fechasInvalidas
                  ? 'Corregí el rango de fechas seleccionado.'
                  : 'No existen registros que coincidan con los filtros seleccionados.'}
              </p>

              <button
                type="button"
                className="p3-ventas-btn-secundario"
                onClick={limpiarFiltros}
              >
                Restablecer filtros
              </button>
            </div>
          ) : (
            <div className="p3-ventas-tabla-contenedor">
              <table className="p3-ventas-tabla">
                <thead>
                  <tr>
                    <th scope="col">Factura</th>
                    <th scope="col">Fecha</th>
                    <th scope="col">Cliente</th>
                    <th scope="col">Producto</th>
                    <th scope="col">Cantidad</th>
                    <th scope="col">Precio unitario</th>
                    <th scope="col">Subtotal</th>
                    <th scope="col">Método de pago</th>
                    <th scope="col">Estado</th>
                  </tr>
                </thead>

                <tbody>
                  {ventas.map(venta => (
                    <tr key={venta.id}>
                      <td>
                        <strong>{venta.numeroFactura}</strong>
                      </td>

                      <td>
                        {new Date(venta.fecha).toLocaleDateString(
                          'es-CR',
                          {
                            timeZone: 'America/Costa_Rica'
                          }
                        )}
                      </td>

                      <td>{venta.cliente}</td>

                      <td>{venta.producto}</td>

                      <td>{venta.cantidad}</td>

                      <td>
                        {moneda(venta.precioUnitario)}
                      </td>

                      <td>{moneda(venta.subtotal)}</td>

                      <td>{venta.metodoPago}</td>

                      <td>
                        <span className="p3-ventas-estado">
                          Exitoso
                        </span>
                      </td>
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
