
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import TiendaCabecera from '../productos/TiendaCabecera.jsx'

import {
  obtenerFacturaPorPago,
  simularCorreoConfirmacion
} from './FacturaStore.js'

import '../styles/Tienda.css'
import './Factura.css'

const moneda = monto =>
  Number(monto).toLocaleString('es-CR', {
    style: 'currency',
    currency: 'CRC'
  })

export default function FacturaPage({ pagoId, onVolver }) {
  const { usuario } = useAuth()

  const [factura, setFactura] = useState(() =>
    obtenerFacturaPorPago(pagoId)
  )

  const [mensaje, setMensaje] = useState('')

  function confirmarCorreo() {
    const respuesta = simularCorreoConfirmacion(factura.id)

    setMensaje(respuesta.mensaje)

    if (respuesta.ok) {
      setFactura(respuesta.factura)
    }
  }

  function imprimirFactura() {
    window.print()
  }

  if (!factura || factura.usuarioId !== usuario?.id) {
    return (
      <main className="bb-tienda">
        <section className="p3-factura">
          <div className="p3-factura-vacia">
            <h1>Factura no disponible</h1>

            <p>
              No se encontró una factura asociada a esta compra.
            </p>

            <button
              type="button"
              className="p3-factura-btn"
              onClick={onVolver}
            >
              Volver a la tienda
            </button>
          </div>
        </section>
      </main>
    )
  }

  return (
    <main className="bb-tienda p3-factura-page">
      <div className="p3-factura-navegacion">
        <TiendaCabecera
          onVolver={onVolver}
          textoVolver="Volver a la tienda"
        />
      </div>

      <section className="p3-factura">
        <div className="p3-factura-confirmacion">
          <h1>¡Gracias por tu compra!</h1>

          <p>
            Tu pago fue procesado correctamente.
            A continuación podés consultar tu factura digital.
          </p>
        </div>

        <article className="p3-factura-documento">
          <header className="p3-factura-header">
            <div>
              <h2>Bellas Boutique</h2>
              <p>Moda, calzado y accesorios</p>
              <p>San José, Costa Rica</p>
            </div>

            <div className="p3-factura-identificacion">
              <h2>Factura digital</h2>
              <strong>{factura.numero}</strong>

              <p>
                {new Date(factura.fecha).toLocaleString('es-CR')}
              </p>

              <span className="p3-factura-estado">
                Pago exitoso
              </span>
            </div>
          </header>

          <div className="p3-factura-informacion">
            <div className="p3-factura-cliente">
              <h3>Datos del cliente</h3>

              <p>
                <strong>Nombre:</strong> {factura.cliente}
              </p>

              <p>
                <strong>Correo:</strong> {factura.correo}
              </p>

              <p>
                <strong>Dirección de entrega:</strong>{' '}
                {factura.direccion || 'No registrada'}
              </p>
            </div>

            <div className="p3-factura-pago">
              <h3>Información del pago</h3>

              <p>
                <strong>Método:</strong> {factura.metodoPago}
              </p>

              <p>
                <strong>Estado:</strong> {factura.estadoPago}
              </p>

              <p>
                <strong>Referencia:</strong> {factura.pagoId}
              </p>
            </div>
          </div>

          <div className="p3-factura-detalle">
            <h3>Detalle de productos</h3>

            <div className="p3-factura-tabla-contenedor">
              <table className="p3-factura-tabla">
                <thead>
                  <tr>
                    <th scope="col">Producto</th>
                    <th scope="col">Cantidad</th>
                    <th scope="col">Precio unitario</th>
                    <th scope="col">Subtotal</th>
                  </tr>
                </thead>

                <tbody>
                  {factura.productos.map(producto => (
                    <tr key={producto.productoId}>
                      <td>{producto.nombre}</td>
                      <td>{producto.cantidad}</td>
                      <td>{moneda(producto.precioUnitario)}</td>
                      <td>{moneda(producto.subtotal)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="p3-factura-totales">
            <div className="p3-factura-total-fila">
              <span>Subtotal</span>
              <span>{moneda(factura.subtotal)}</span>
            </div>

            <div className="p3-factura-total-fila">
              <span>IVA (13%)</span>
              <span>{moneda(factura.impuesto)}</span>
            </div>

            <div className="p3-factura-total-fila p3-factura-total-final">
              <strong>Total pagado</strong>
              <strong>{moneda(factura.total)}</strong>
            </div>
          </div>

          <footer className="p3-factura-footer">
            <p>Gracias por elegir Bellas Boutique.</p>

            <small>
              Factura generada con fines académicos.
              No constituye un comprobante fiscal oficial.
            </small>
          </footer>
        </article>

        <div className="p3-factura-correo">
          <h3>Confirmación de compra</h3>

          <p>
            Correo de destino: <strong>{factura.correo}</strong>
          </p>

          <p>
            Estado:{' '}
            <strong>
              {factura.correoConfirmacion.estado === 'Simulado'
                ? 'Envío simulado correctamente'
                : 'Pendiente de confirmación'}
            </strong>
          </p>

          {factura.correoConfirmacion.estado !== 'Simulado' && (
            <button
              type="button"
              className="p3-factura-btn-secundario"
              onClick={confirmarCorreo}
            >
              Simular envío de correo
            </button>
          )}

          {mensaje && (
            <p className="p3-factura-mensaje" role="status">
              {mensaje}
            </p>
          )}
        </div>

        <div className="p3-factura-acciones">
          <button
            type="button"
            className="p3-factura-btn"
            onClick={imprimirFactura}
          >
            Imprimir / Guardar PDF
          </button>

          <button
            type="button"
            className="p3-factura-btn-secundario"
            onClick={onVolver}
          >
            Continuar comprando
          </button>
        </div>
      </section>
    </main>
  )
}
